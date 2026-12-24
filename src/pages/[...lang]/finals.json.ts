import { contests } from '../../lib/data';
import { songOf } from '../../lib/stats';
import { langPaths, songName, artistName, type Lang } from '../../lib/i18n';
export const getStaticPaths = langPaths;
/** Every final for the scoreboard page: [entry, country, artist, song, place, path]. The cancelled 2020 contest has no places. */
export const GET = ({ props }: { props: { lang: Lang } }) => {
  const { lang } = props;
  const out = Object.fromEntries(contests.map((c) => {
    const list = c.cancelled ? c.entries.map((_, i) => ({ entry: i, place: null })) : c.rounds.final!.results;
    return [c.year, list.map((r) => { const s = songOf(c, r.entry); return [r.entry, s.e.country, artistName(lang, s.e), songName(lang, s.e), r.place ?? null, s.path]; })];
  }).filter(([, l]) => (l as unknown[]).length));
  return new Response(JSON.stringify(out), { headers: { 'Content-Type': 'application/json' } });
};
