// Turns cached Wikipedia pages into src/data/contests/<year>.json.
import * as cheerio from 'cheerio';
import { readFileSync, writeFileSync, readdirSync, mkdirSync, existsSync } from 'node:fs';

const countries = JSON.parse(readFileSync('src/data/countries.json', 'utf8'));
const byName = new Map(countries.map((c) => [c.en.toLowerCase(), c.id]));
for (const [alias, id] of Object.entries({
  'the netherlands': 'nl', 'czech republic': 'cz', macedonia: 'mk', 'f.y.r. macedonia': 'mk', 'fyr macedonia': 'mk',
  'bosnia & herzegovina': 'ba', 'bosnia-herzegovina': 'ba', 'west germany': 'de', türkiye: 'tr', 'serbia & montenegro': 'cs',
  'rest of the world': 'row', 'rest of world': 'row', 'online vote': 'row', 'kazakhstan': 'kz', 'rest of the world vote': 'row',
})) byName.set(alias, id);

const clean = (s) => s.replace(/\[[^\]]*\]/g, '').replace(/[\u00a0\s]+/g, ' ').replace(/\u200b/g, '').trim();
const country = (s) => byName.get(clean(s).replace(/[‡†*]/g, '').trim().replace(/\s*\(.*\)$/, '').toLowerCase());
const num = (s) => (/^\d+$/.test(clean(s).replace(/[^\d].*$/, '')) ? parseInt(clean(s), 10) : null);
// `"At Ve'Ani" (את ואני)` -> title + original-script title
const title = (s) => {
  const m = clean(s).match(/^["“](.+)["”]\s*\((.+)\)$/);
  return m ? { song: m[1].trim(), native: m[2].trim() } : { song: clean(s).replace(/^["“]+|["”]+$/g, '').trim(), native: null };
};

const LAST = 2026;
const problems = [];

function parse(year, series, file) {
  const page = JSON.parse(readFileSync(file, 'utf8'));
  const main = series === 'main';
  const problem = (s) => problems.push(`${series} ${s}`);
  const $ = cheerio.load(page.html);
  // Machine-readable dates sit in hidden spans, so lift them out before hidden content is dropped.
  $('.bday').each((_, b) => { $(b).closest('.infobox-data').attr('data-date', $(b).closest('.infobox-data').attr('data-date') ?? $(b).text()); });
  $('style, link, sup.reference, .noprint, [style*="display:none"], [style*="display: none"]').remove();

  const text = (el) => clean($(el).text());
  // Splits <li>/<br> separated cells into a list.
  const list = (el) => {
    const c = $(el).clone();
    if (c.find('li').length) return c.find('li').map((_, li) => clean($(li).text())).get().filter(Boolean);
    c.find('br').replaceWith('\n');
    return c.text().split('\n').map(clean).filter(Boolean);
  };
  // Only when the link covers the whole name: "A and B" linking to A alone must not become A.
  const wiki = (el, whole) => {
    const h = $(el).find('a[href^="/wiki/"]').filter((_, a) => !/_in_the_Eurovision_Song_Contest|File:/.test($(a).attr('href')) && text(a) === whole).first().attr('href');
    return h ? decodeURIComponent(h.slice(6).split('#')[0]).replace(/_/g, ' ') : null;
  };
  // Expands rowspan/colspan so that grid[r][c] is always the covering cell.
  const grid = (table) => {
    const g = [];
    $(table).find('tr').each((r, tr) => {
      g[r] ??= [];
      let c = 0;
      $(tr).children('td,th').each((_, cell) => {
        while (g[r][c]) c++;
        const rs = parseInt($(cell).attr('rowspan')) || 1, cs = parseInt($(cell).attr('colspan')) || 1;
        for (let i = 0; i < rs; i++) for (let j = 0; j < cs; j++) (g[r + i] ??= [])[c + j] = cell;
        c += cs;
      });
    });
    return g;
  };

  // ---- infobox
  const info = {};
  $('table.infobox').first().find('tr').each((_, tr) => {
    const k = text($(tr).find('.infobox-label'));
    if (k) info[k.toLowerCase()] ??= $(tr).find('.infobox-data').get(0);
  });
  const months = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december'];
  const date = (k) => {
    if (!info[k]) return null;
    const m = text(info[k]).match(/(\d{1,2}) ([A-Z][a-z]+) (\d{4})/);
    const mm = m ? months.indexOf(m[2].toLowerCase()) + 1 : 0;
    return $(info[k]).attr('data-date') ?? (mm ? `${m[3]}-${String(mm).padStart(2, '0')}-${m[1].padStart(2, '0')}` : null);
  };
  const venueLines = info.venue ? list(info.venue) : [];
  const hostCountry = country(venueLines.at(-1)?.split(',').at(-1) ?? '');
  const people = (...keys) => keys.flatMap((k) => (info[k] ? list(info[k]) : []));
  const nations = (k) => (info[k] ? [...new Set($(info[k]).find('a').map((_, a) => country(text(a))).get().filter(Boolean))] : []);
  const contest = {
    year, series,
    cancelled: main && year === 2020,
    source: { title: page.title, revid: page.revid },
    dates: { semi1: date('semi-final 1') ?? date('semi-final'), semi2: date('semi-final 2'), final: date('final') },
    venue: venueLines.length > 1 ? venueLines.slice(0, -1).join(' ').replace(/,$/, '') : null,
    venueWiki: info.venue ? wiki(info.venue, venueLines[0]) : null,
    city: venueLines.at(-1)?.split(',')[0].trim() ?? null,
    host: hostCountry ?? null,
    broadcaster: info['host broadcaster'] ? list(info['host broadcaster']).join(' / ') : null,
    presenters: info.presenter || info.presenters ? list(info.presenter ?? info.presenters) : [],
    crew: {
      director: people('director', 'directors'), producer: people('executive producer', 'executive producers', 'producer'),
      music: people('musical director'), supervisor: people('executive supervisor', 'scrutineer', 'esc director'),
    },
    debut: nations('debuting countries'), returning: nations('returning countries'), absent: nations('non-returning countries'),
    spokespersons: {}, commentators: [], awards: [],
    entries: [],
    rounds: {},
  };

  // ---- tables, tagged with the section they are in
  const tables = [];
  let h2 = '', h3 = '', nested = false;
  $('h2,h3,h4,table.wikitable').each((_, e) => {
    // The Asia page nests its contest one level down ("2026 contest" > "Participants").
    if (e.name === 'h2') { h2 = text(e); h3 = ''; nested = /^\d{4} contest$/.test(h2); } else if (e.name === 'h3' && nested) { h2 = text(e); h3 = ''; } else if (/^h[34]$/.test(e.name) && (e.name === 'h3' || nested)) h3 = text(e);
    else if (!$(e).parents('table.wikitable').length) tables.push({ h2, h3, el: e, g: grid(e), caption: text($(e).find('caption')) });
  });
  const roundOf = (t) => {
    const s = `${t.h3} ${t.caption}`.toLowerCase();
    if (/qualifying|preselection|pre-selection/.test(s)) return 'qual';
    if (/semi-?final 1|first semi/.test(s)) return 'semi1';
    if (/semi-?final 2|second semi/.test(s)) return 'semi2';
    if (/semi-?final/.test(s)) return 'semi1';
    return 'final';
  };
  const headerIndex = (g) => {
    const row = g.findIndex((r) => r?.some((c) => c && /^country$/i.test(text(c))));
    if (row < 0) return null;
    const names = g[row].map((c) => text(c).toLowerCase());
    return { row, col: (re) => names.findIndex((n) => re.test(n)) };
  };

  // ---- participants
  const same = (a, b) => a.localeCompare(b, 'en', { sensitivity: 'base', ignorePunctuation: true }) === 0;
  const find = (cid, artist, song) => {
    const own = contest.entries.filter((e) => e.country === cid);
    return own.length < 2 ? own[0] : own.find((e) => same(e.song, song)) ?? own.find((e) => same(e.artist, artist));
  };
  for (const t of tables.filter((t) => /participants|participating/i.test(t.h2))) {
    const h = headerIndex(t.g);
    if (!h || h.col(/^artist/) < 0 || h.col(/^song$|^song /) < 0) continue;
    const at = { b: h.col(/broadcaster/), a: h.col(/^artist/), s: h.col(/^song$|^song /), l: h.col(/^language/), w: h.col(/songwriter/), m: h.col(/conductor/), c: h.col(/^country$/) };
    for (const r of t.g.slice(h.row + 1)) {
      const cid = r?.[at.c] && country(text(r[at.c]));
      if (!cid || !r[at.s]) continue;
      const { song, native } = title(text(r[at.s]));
      const artist = text(r[at.a]);
      if (!song || find(cid, artist, song) && !(main && year === 1956)) continue;
      contest.entries.push({
        country: cid, artist, song, songNative: native,
        artistWiki: wiki(r[at.a], artist), songWiki: wiki(r[at.s], song),
        songLang: $(r[at.s]).find('[lang]').first().attr('lang') ?? null,
        languages: at.l < 0 ? [] : list(r[at.l]).flatMap((x) => x.split(/,\s*/)).filter(Boolean),
        writers: at.w < 0 ? [] : list(r[at.w]),
        conductor: at.m < 0 ? null : text(r[at.m]) || null,
        broadcaster: at.b < 0 ? null : text(r[at.b]) || null,
      });
    }
  }

  // ---- results (2020 only ever drew a running order)
  if (!contest.cancelled) for (const t of tables.filter((t) => /overview|results|semi|final/i.test(t.h2) && !/detailed/i.test(t.h2))) {
    const h = headerIndex(t.g);
    if (!h || h.col(/^r\/o|^draw/) < 0 || h.col(/^song/) < 0) continue;
    const key = roundOf(t);
    if (contest.rounds[key]) continue;
    const at = { r: h.col(/^r\/o|^draw/), c: h.col(/^country$/), a: h.col(/^artist/), s: h.col(/^song/), p: h.col(/^(points|votes)/), pl: h.col(/^place/) };
    const results = [];
    for (const r of t.g.slice(h.row + 1)) {
      const cid = r?.[at.c] && country(text(r[at.c]));
      if (!cid) continue;
      const { song } = title(text(r[at.s])), artist = text(r[at.a]);
      const e = find(cid, artist, song);
      if (!e) { problem(`${year} ${key}: no participant for ${cid} "${song}"`); continue; }
      results.push({ entry: contest.entries.indexOf(e), ro: num(text(r[at.r])), points: at.p < 0 ? null : num(text(r[at.p])), place: at.pl < 0 ? null : num(text(r[at.pl])) });
    }
    if (results.length) contest.rounds[key] = { results, votes: {} };
  }

  // ---- voting matrices
  for (const t of tables.filter((t) => /detailed/i.test(t.h2))) {
    const { g } = t;
    const totalRow = g.findIndex((r) => r?.some((c) => c && /^total (score|points|votes)$/i.test(text(c))));
    const round = contest.rounds[roundOf(t)];
    if (totalRow < 0 || !round) continue;
    // First body row = first one whose second column holds a country.
    const body = g.findIndex((r, i) => i > totalRow && r?.[1] && country(text(r[1])));
    if (body < 0) { problem(`${year}: voting table without body`); continue; }
    const cols = [];
    g[body].forEach((_, c) => {
      const heads = [...new Set(g.slice(0, body).map((r) => r?.[c]).filter(Boolean))].map(text);
      const voter = heads.map(country).find(Boolean);
      const label = heads.join(' ').toLowerCase();
      // Junior juries that are not countries: the 2012-15 kids jury and the 2016 experts.
      const own = heads.filter((h) => h && !/^(voting procedure|contestants|competing countries|(kids|adult|expert) jury( vote)?s?|jury vote)$/i.test(h) && !/score/i.test(h));
      const special = series !== 'junior' ? null : year < 2016 && heads.includes('Kids Jury') ? '@Kids Jury' : year === 2016 && !voter && c > 5 && own.length === 1 ? `@${own[0]}` : null;
      if (special) cols.push({ c, voter: special, type: null });
      else if (voter) cols.push({ c, voter, type: /tele|online|\bpublic\b/.test(label) ? 'tele' : /jury/.test(label) ? 'jury' : null });
      else if (/^total (score|points|votes)/.test(label)) cols.push({ c, sum: 'points' });
      else if (/kids jury/.test(label) && c < 6) cols.push({ c, sum: 'kids' });
      else if (/expert jury/.test(label) && c < 6) cols.push({ c, sum: 'expert' });
      else if (/jury/.test(label) && c < 6) cols.push({ c, sum: 'jury' });
      else if (/tele|online|\bpublic\b/.test(label) && c < 6) cols.push({ c, sum: 'tele' });
    });
    const capType = /tele|online/i.test(t.caption) ? 'tele' : /kids jury/i.test(t.caption) ? 'kids' : /expert jury/i.test(t.caption) ? 'expert' : /jury/i.test(t.caption) ? 'jury' : null;
    const split = cols.some((c) => c.sum === 'jury' || c.sum === 'tele');
    const used = new Set();
    for (const r of g.slice(body)) {
      const cid = r?.[1] && country(text(r[1]));
      if (!cid) continue;
      const res = round.results.find((x) => contest.entries[x.entry].country === cid);
      if (!res) { problem(`${year}: votes for ${cid} without result`); continue; }
      for (const col of cols) {
        if (!r[col.c]) continue;
        const v = num(text(r[col.c]));
        if (col.sum) { if (v !== null) { if (col.sum === 'points') res.total = v; else res[col.sum] = v; } continue; }
        const type = col.type ?? (split ? capType : null) ?? 'all';
        const row = ((round.votes[type] ??= {})[col.voter] ??= {});
        if (v) row[res.entry] = v;
      }
      used.add(cid);
    }
  }

  // ---- spokespersons, commentators, awards
  let s2 = '', s3 = '', done = false;
  $('h2,h3,h4,ol,ul').each((_, e) => {
    if (e.name === 'h2') { s2 = text(e); s3 = ''; return; }
    if (/^h/.test(e.name)) { s3 = text(e); return; }
    if (!/^spokespersons/i.test(s3) || $(e).parents('ol,ul,table').length) return;
    $(e).children('li').each((_, li) => {
      const m = text(li).match(/^(.+?)\s+[–—-]\s+(.+)$/);
      const cid = m && country(m[1]);
      if (cid) contest.spokespersons[cid] ??= m[2];
    });
  });
  for (const t of tables.filter((t) => /broadcast/i.test(t.h2) && /participating/i.test(t.caption) && !/non-participating/i.test(t.caption))) {
    const h = headerIndex(t.g);
    const at = h && { c: h.col(/^country$/), m: h.col(/^commentator/), s: h.col(/^show/) };
    if (!h || at.m < 0) continue;
    const seen = new Map();
    for (const r of t.g.slice(h.row + 1)) {
      const cid = r?.[at.c] && country(text(r[at.c]));
      const names = r?.[at.m] ? list(r[at.m]).join(', ') : '';
      if (!cid || !names || /^(unknown|none|no commentary|n\/a|—|–|-)$/i.test(names)) continue;
      if (!seen.has(cid)) seen.set(cid, new Set());
      seen.get(cid).add(names);
    }
    for (const [cid, set] of seen) contest.commentators.push([cid, [...set]]);
  }
  for (const t of tables.filter((t) => /award/i.test(t.h2) && /bezen/i.test(t.h3))) {
    const h = headerIndex(t.g);
    const at = h && { k: h.col(/^(category|award)/), c: h.col(/^country$/), s: h.col(/^song/) };
    if (!h || at.k < 0 || at.s < 0) continue;
    for (const r of t.g.slice(h.row + 1)) {
      const cid = r?.[at.c] && country(text(r[at.c]));
      const e = cid && find(cid, '', title(text(r[at.s])).song);
      if (e) contest.awards.push([text(r[at.k]), contest.entries.indexOf(e)]);
    }
  }

  // Winner fallback (1956 has no published ranking).
  if (main && year === 1956) {
    const w = contest.rounds.final.results.find((r) => contest.entries[r.entry].song === 'Refrain');
    if (w) w.place = 1;
  }
  return contest;
}

let n = 0;
const run = (year, series, file) => {
  const dir = `src/data/${series === 'main' ? 'contests' : series}`;
  mkdirSync(dir, { recursive: true });
  writeFileSync(`${dir}/${year}.json`, JSON.stringify(parse(year, series, file)));
  n++;
};
for (const f of readdirSync('.cache/pages')) if (parseInt(f) <= LAST) run(parseInt(f), 'main', `.cache/pages/${f}`);
if (existsSync('.cache/extra/junior')) for (const f of readdirSync('.cache/extra/junior')) run(parseInt(f), 'junior', `.cache/extra/junior/${f}`);
if (existsSync('.cache/extra/asia-2026.json')) run(2026, 'asia', '.cache/extra/asia-2026.json');
console.log(`${n} contests written`);
if (problems.length) console.log(problems.join('\n'));
