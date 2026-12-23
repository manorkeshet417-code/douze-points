// Turns the cached pages of sister contests, national selections and the next contest into small JSON tables.
import * as cheerio from 'cheerio';
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
const countries = JSON.parse(readFileSync('src/data/countries.json', 'utf8'));
const ids = new Map(countries.flatMap((c) => [[c.en.toLowerCase(), c.id]]));
for (const [k, v] of Object.entries({ macedonia: 'mk', 'west germany': 'de', türkiye: 'tr', 'czech republic': 'cz' })) ids.set(k, v);
const clean = (s) => s.replace(/\[[^\]]*\]/g, '').replace(/[\u00a0\s]+/g, ' ').replace(/[†‡◁]/g, '').trim();
const country = (s) => ids.get(clean(s).toLowerCase());
const load = (f) => {
  const p = `.cache/extra/${f}.json`;
  if (!existsSync(p)) return null;
  const { html, title, revid } = JSON.parse(readFileSync(p, 'utf8'));
  const $ = cheerio.load(html);
  $('style, link, sup, .noprint, [style*="display:none"], [style*="display: none"]').remove();
  $('br').replaceWith(' / ');
  $('td li + li').prepend(' / ');
  $('small').each((_, e) => { $(e).prepend(' '); });
  const tables = [];
  let h = '';
  $('h2,h3,h4,table.wikitable').each((_, e) => {
    if (e.name !== 'table') { h = clean($(e).text()); return; }
    const g = [];
    $(e).find('tr').each((r, tr) => {
      g[r] ??= []; let c = 0;
      $(tr).children('td,th').each((_, cell) => {
        while (g[r][c] !== undefined) c++;
        const rs = parseInt($(cell).attr('rowspan')) || 1, cs = parseInt($(cell).attr('colspan')) || 1;
        const txt = clean($(cell).text()).replace(/^\/ | \/$/g, '');
        for (let i = 0; i < rs; i++) for (let j = 0; j < cs; j++) (g[r + i] ??= [])[c + j] = txt;
        c += cs;
      });
    });
    tables.push({ h, cap: clean($(e).find('caption').text()), g });
  });
  return { source: { title, revid }, tables };
};
const unquote = (s0) => { const s = s0.replace(/^''|''(?= \/|$)/g, ''); const m = s.match(/^["“„](.+?)["”“]/); return (m ? m[1] : s).trim(); };
/** Rows of every table that has all the wanted columns; cols maps our key to a pattern for the column heading. */
const rows = (page, cols, { where, min = 2 } = {}) => {
  const out = [];
  for (const t of page.tables) {
    if (where && !where.test(`${t.h} ${t.cap}`)) continue;
    const head = t.g.findIndex((r) => Object.values(cols).every((re) => r.some((c) => re.test(c ?? ''))));
    if (head < 0 || head > 2) continue;
    const at = Object.fromEntries(Object.entries(cols).map(([k, re]) => [k, t.g[head].findIndex((c) => re.test(c ?? ''))]));
    const body = t.g.slice(head + 1).map((r) => Object.fromEntries(Object.entries(at).map(([k, i]) => [k, r[i] ?? '']))).filter((r) => !r.year || /^\d{4}/.test(r.year));
    if (body.length < min) continue;
    out.push(...body);
  }
  return out;
};
const tidy = (r) => {
  const o = { ...r };
  for (const k of Object.keys(o)) if (/^(N\/A|Unknown|TB[AD])$/i.test(o[k])) o[k] = '';
  if (o.year) o.year = parseInt(o.year);
  if (o.song) o.song = unquote(o.song);
  if (o.country) o.country = country(o.country) ?? `@${o.country}`;
  return o;
};
const uniq = (l) => [...new Map(l.map((r) => [JSON.stringify(r), r])).values()];

// ---- sister contests
const Y = /^year/i;
const family = {
  musicians: ['family/Eurovision-Young-Musicians', { year: Y, city: /^host city/i, country: /^winner$/i, artist: /^performer/i, instrument: /^instrument$/i, song: /^piece/i }, { where: /winners by year/i }],
  dancers: ['family/Eurovision-Young-Dancers', { year: Y, city: /^host city/i, country: /^winner/i, artist: /^performer/i, song: /^dance/i }, { where: /winners by year/i }],
  choir: ['family/Eurovision-Choir', { year: Y, city: /^host city/i, country: /^winner$/i, artist: /^choir/i, song: /^song/i }],
  dance: ['family/Eurovision-Dance-Contest', { year: Y, city: /^host city/i, country: /^winner$/i, artist: /^dancers/i, song: /^dance style/i, points: /^points/i }],
  intervision: ['family/Intervision-Song-Contest', { year: Y, city: /^host city/i, country: /^country$/i, artist: /^artist$/i, song: /^song$/i, language: /^language$/i }, { where: /winners/i }],
  turkvision: ['family/Turkvision-Song-Contest', { year: Y, city: /^host city/i, country: /^winner$/i, artist: /^performer/i, song: /^song/i, points: /^points/i }],
  american: ['family/American-Song-Contest', { place: /^place/i, country: /^state/i, artist: /^artist/i, song: /^song/i, points: /^(total|points)/i }],
  congratulations: ['family/Congratulations-50-Years-of-the-Eurovision-Song-Contest', { place: /^place/i, year: Y, country: /^country$/i, artist: /^artist/i, song: /^song/i, points: /^points/i }, { where: /second round/i }],
  hits: ['family/Eurovision-Song-Contest-s-Greatest-Hits', { year: Y, country: /^country$/i, artist: /^artist/i, song: /^song/i }],
  shine: ['family/Eurovision-Europe-Shine-a-Light', { country: /^country$/i, city: /^location/i, artist: /^artist/i, song: /^song/i }],
  abu: ['family/ABU-TV-Song-Festival', { year: Y, city: /^host city/i, venue: /^venue/i, participants: /^participants/i }],
  ogae: ['family/OGAE', { year: Y, country: /^winner$/i, song: /^song$/i, artist: /^artist$/i }, { where: /winners and runners-up of the OGAE Poll/i }],
  intervision2025: ['family/Intervision-2025', { place: /^place/i, country: /^country$/i, artist: /^artist/i, song: /^song/i, points: /^points/i }],
  circus: ['family/Eurovision-Magic-Circus-Show'], fire: ['family/Eurovision-Song-Contest-The-Story-of-Fire-Saga'],
};
const fam = {};
for (const [k, [file, cols, opt]] of Object.entries(family)) {
  const p = load(file);
  if (!p) { console.log('no page', k); continue; }
  // Drops section rows that span the whole table and editions that have not happened yet.
  let list = cols ? uniq(rows(p, cols, opt).filter((r) => !cols.country || (r.country && r.country !== r.artist)).map(tidy)).filter((r) => !(r.year > 2026)) : [];
  if (cols?.place) list.sort((a, b) => parseInt(a.place) - parseInt(b.place));
  fam[k] = { source: p.source, rows: list };
  console.log('family', k, list.length, JSON.stringify(list[0] ?? null), JSON.stringify(list.at(-1) ?? null).slice(0, 160));
}
writeFileSync('src/data/family-tables.json', JSON.stringify(fam));

// ---- national selections: winners by year
// Only pages about the event itself: a country's own Eurovision page lists entries, not selection winners.
const national = { se: 'Melodifestivalen', it: 'Festival-di-Sanremo', dk: 'Dansk-Melodi-Grand-Prix', no: 'Melodi-Grand-Prix', fi: 'Uuden-Musiikin-Kilpailu', ee: 'Eesti-Laul', al: 'Festivali-i-Këngës', pt: 'Festival-da-Canção', es: 'Benidorm-Fest', is: 'Söngvakeppnin', lv: 'Supernova-Latvian-TV-series-', il: 'HaKokhav-HaBa', ua: 'Vidbir', rs: 'Pesma-za-Evroviziju' };
const nat = {};
for (const [id, f] of Object.entries(national)) {
  const p = load(`national/${f}`);
  if (!p) { console.log('no page', id, f); continue; }
  const get = (o) => rows(p, { year: /^(year|edition)$/i, song: /^song/i, artist: /^artist/i }, o);
  let list = get({ where: id === 'il' ? /eurovision song/i : id === 'rs' ? /^editions/i : id === 'it' ? /big artists/i : /winner|editions/i, min: 3 });
  if (!list.length) list = get({ min: 3 });
  const seen = new Map();
  for (const r of list.map(tidy)) if (r.song && r.artist && r.year && r.year <= 2026 && !/^(TB[AD]|confirmed|did not|no contest|cancel|not held|—|-)/i.test(r.song)) { const k = `${r.year}|${r.song}`; if (!seen.has(k)) seen.set(k, { ...r, artist: r.artist.replace(/ \((w|v|a)\)/g, '').replace(/ \/ /g, ', ') }); }
  nat[id] = { source: p.source, rows: [...seen.values()].sort((a, b) => b.year - a.year) };
  const r = nat[id].rows;
  console.log('national', id, r.length, new Set(r.map((x) => x.year)).size, JSON.stringify(r[0] ?? null), JSON.stringify(r.at(-1) ?? null));
}
writeFileSync('src/data/national-tables.json', JSON.stringify(nat));

// The 2027 line-up (next.json) is kept up to date by scripts/update.mjs.
