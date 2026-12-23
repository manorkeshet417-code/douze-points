import { contests, allContests, contestPath, countries, countryById, winners, type Contest, type Entry, type Result, type Round } from './data';

export interface Song {
  id: number; c: Contest; e: Entry; i: number; path: string;
  /** Took part in the contest proper: not 2020, not knocked out in the 1996 qualifying round. */
  competed: boolean;
  final: Result | null;
  best: Partial<Record<Round, Result>>;
}
export const roundOrder: Round[] = ['final', 'semi2', 'semi1', 'qual'];

/** Every song in every series; `songs` below is the main contest alone, which is what the records count. */
export const allSongs: Song[] = allContests.flatMap((c) => {
  const seen = new Map<string, number>();
  return c.entries.map((e, i) => {
    const n = (seen.get(e.country) ?? 0) + 1;
    seen.set(e.country, n);
    const best: Song['best'] = {};
    for (const r of roundOrder) { const x = c.rounds[r]?.results.find((q) => q.entry === i); if (x) best[r] = x; }
    return { id: 0, c, e, i, path: `${contestPath(c)}${countryById.get(e.country)!.slug}${n > 1 ? `-${n}` : ''}/`, competed: !!(best.final || best.semi1 || best.semi2), final: best.final ?? null, best };
  });
}).map((s, id) => ({ ...s, id }));
export const songs = allSongs.filter((s) => s.c.series === 'main');

const key = (c: Contest, i: number) => `${c.series}:${c.year}:${i}`;
const index = new Map(allSongs.map((s) => [key(s.c, s.i), s]));
export const songOf = (c: Contest, i: number) => index.get(key(c, i))!;
export const songsOf = (cid: string, series: Song['c']['series'] = 'main') => allSongs.filter((s) => s.c.series === series && s.e.country === cid);
export const won = (s: Song) => s.final?.place === 1;
export const lastPlace = (s: Song) => {
  if (!s.final?.place) return false;
  return s.final.place === Math.max(...s.c.rounds.final!.results.map((r) => r.place ?? 0));
};
export const nul = (s: Song) => s.final?.points === 0;

const group = <T,>(items: T[], keys: (t: T) => string[]) => {
  const m = new Map<string, T[]>();
  for (const it of items) for (const k of new Set(keys(it))) m.set(k, [...(m.get(k) ?? []), it]);
  return m;
};
const credit = (n: string) => n.replace(/\s*\(.*\)$/, '').trim();
export const byWriter = group(songs, (s) => s.e.writers.map(credit));
export const byArtist = group(songs, (s) => [s.e.artistWiki ?? s.e.artist]);
// Song pages also follow people between contests: Junior winners who came back as adults, for example.
const byWriterAll = group(allSongs, (s) => s.e.writers.map(credit));
const byArtistAll = group(allSongs, (s) => [...new Set([s.e.artistWiki ?? s.e.artist, s.e.artist])]);
export const otherByWriter = (s: Song) =>
  s.e.writers.map(credit).map((w) => ({ w, list: (byWriterAll.get(w) ?? []).filter((x) => x.id !== s.id) })).filter((x) => x.list.length);
export const otherByArtist = (s: Song) => [...new Set([...(byArtistAll.get(s.e.artistWiki ?? s.e.artist) ?? []), ...(byArtistAll.get(s.e.artist) ?? [])])].filter((x) => x.id !== s.id);

/** Points between countries in finals since 1975, when the 12-point system began. */
export interface Pair { from: string; to: string; points: number; twelves: number; times: number }
const pairMap = new Map<string, Pair>();
for (const c of contests) {
  if (c.year < 1975 || !c.rounds.final) continue;
  const r = c.rounds.final;
  for (const m of Object.values(r.votes)) for (const [from, given] of Object.entries(m!)) for (const x of r.results) {
    const to = c.entries[x.entry].country;
    if (from === to || from === 'row') continue;
    const k = `${from}>${to}`;
    const p = pairMap.get(k) ?? { from, to, points: 0, twelves: 0, times: 0 };
    const v = given[x.entry] ?? 0;
    p.points += v; p.times++; if (v === 12) p.twelves++;
    pairMap.set(k, p);
  }
}
export const pairs = [...pairMap.values()];

export const summary = (cid: string, series: Song['c']['series'] = 'main') => {
  const all = songsOf(cid, series).filter((s) => s.competed);
  const finals = all.filter((s) => s.final);
  const places = finals.map((s) => s.final!.place).filter((p): p is number => p != null);
  return {
    all, finals, wins: finals.filter(won), best: places.length ? Math.min(...places) : null,
    top5: places.filter((p) => p <= 5).length, last: finals.filter(lastPlace), nul: finals.filter(nul),
    points: finals.reduce((a, s) => a + (s.final!.points ?? 0), 0),
    first: all[0]?.c.year, latest: all.at(-1)?.c.year,
    hosted: allContests.filter((c) => c.series === series).filter((c) => c.host === cid && !c.cancelled),
  };
};
export const tableOf = (series: Song['c']['series']) => countries.map((c) => ({ ...c, ...summary(c.id, series) })).filter((c) => c.all.length);
export const table = tableOf('main');

export const margin = (c: Contest) => {
  const pts = (c.rounds.final?.results ?? []).map((r) => r.points ?? -1).sort((a, b) => b - a);
  return pts.length > 1 && pts[0] > 0 ? pts[0] - pts[1] : null;
};
export { winners };

/** Points as a share of the most the song could have received (12 from every other voter). Meaningful from 1975. */
export const share = (s: Song) => {
  if (s.c.series !== 'main' || s.c.year < 1975 || s.final?.points == null) return null;
  const max = Object.values(s.c.rounds.final!.votes).reduce((a, m) => a + Object.keys(m!).filter((v) => v !== s.e.country).length * 12, 0);
  return max ? s.final.points / max : null;
};
/** Who gave a song its points in a round: voter, points per type, total; highest first. */
export const received = (s: Song, r: Round) => {
  const votes = s.c.rounds[r]!.votes;
  const by = new Map<string, Partial<Record<string, number>>>();
  for (const [type, m] of Object.entries(votes)) for (const [v, given] of Object.entries(m!)) if (given[s.i]) by.set(v, { ...by.get(v), [type]: given[s.i] });
  return [...by].map(([v, p]) => ({ v, p, sum: Object.values(p).reduce<number>((a, b) => a + (b ?? 0), 0) })).sort((a, b) => b.sum - a.sum);
};
/** Final results that had both a jury and a public score, with the rank in each. */
export const splits = (c: Contest) => {
  const rs = (c.rounds.final?.results ?? []).filter((r) => r.jury != null && r.tele != null);
  const rank = (k: 'jury' | 'tele', v: number) => 1 + rs.filter((r) => r[k]! > v).length;
  return rs.map((r) => ({ r, j: rank('jury', r.jury!), t: rank('tele', r.tele!) }));
};
