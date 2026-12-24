// The automatic update: refreshes what changes on the way to the 2027 contests. Runs on a schedule in GitHub Actions.
//   node scripts/update.mjs         write the changes
//   node scripts/update.mjs --dry   only show them
// Each source is handled alone. If one cannot be read, or its new data looks wrong, the site keeps what it had.
import { readFileSync, writeFileSync } from 'node:fs';
import { settled, tables, countryId, unquote } from './wiki.mjs';
import { sources, contenders } from './contenders.mjs';
const dry = process.argv.includes('--dry');
const read = (f) => JSON.parse(readFileSync(`src/data/${f}.json`, 'utf8'));
const save = (f, x, indent) => { if (!dry) writeFileSync(`src/data/${f}.json`, JSON.stringify(x, null, indent) + (indent ? '\n' : '')); };
const today = new Date().toISOString().slice(0, 10);
const problems = [], notes = [];
const warn = (s) => { problems.push(s); console.log(process.env.GITHUB_ACTIONS ? `::warning::${s}` : `WARNING ${s}`); };
const step = async (name, f) => { try { await f(); } catch (e) { warn(`${name}: ${e.message}. Kept the previous data.`); } };
const need = (ok, why) => { if (!ok) throw new Error(why); };
const names = Object.fromEntries(read('countries').map((c) => [c.id, c]));
const text = (s) => { need(s.length <= 120 && !/https?:|www\.|[<>{}]/i.test(s), `odd text "${s.slice(0, 60)}"`); return s; };
// A duo whose link leads to only one member gets no link, so the photo never shows half an act.
/** Reads a "Country | Broadcaster | Artist..." table; an unannounced act is "TBD" with an optional date. */
const participants = (html, act) => {
  const t = tables(html).find((x) => /participants/i.test(x.cap));
  need(t, 'participants table not found');
  const head = t.grid[0].map((c) => c.t), at = (re) => head.findIndex((h) => re.test(h));
  const col = { c: at(/^Country/), b: at(/^Broadcaster/), a: at(act), s: at(/^Song$/), l: at(/^Language/) };
  need(col.c >= 0 && col.b >= 0 && col.a >= 0, 'the table columns have changed');
  return t.grid.slice(1).map((r) => {
    const cell = (i) => (i >= 0 && r[i]?.t && !/^TB[AD]/.test(r[i].t) ? text(r[i].t) : null);
    const tbd = r.slice(2).find((c) => /^TB[AD]/.test(c.t))?.t.replace(/^TB[AD]\s*\/?\s*/, '') || null;
    const id = countryId(r[col.c].t), artist = cell(col.a)?.replace(/ \/ /g, ' ') ?? null, song = cell(col.s);
    need(id, `unknown country "${r[col.c].t}"`);
    const lang = cell(col.l);
    return { id, broadcaster: cell(col.b), artist, wiki: artist && !(/ and | & |, /.test(artist) && !/ and | & |, /.test(r[col.a].link ?? '')) ? r[col.a].link : null, song: song && song !== artist ? unquote(song) : null, languages: lang && lang !== song ? lang : null, date: tbd && /^(\d{1,2} )?[A-Z][a-z]+ \d{4}$/.test(tbd) ? tbd : null };
  });
};
const sameish = (was, now, what) => {
  const lost = was.filter((x) => !now.includes(x));
  need(lost.length <= Math.max(1, was.length * 0.1), `${lost.length} ${what} disappeared (${lost.slice(0, 5).join(', ')})`);
};

const news = read('news'), fresh = [];
await step('Eurovision 2027', async () => {
  const page = await settled('Eurovision Song Contest 2027'), old = read('next');
  const list = participants(page.html, /^Artist/).map(({ id, broadcaster, ...e }) => ({ country: id, broadcaster, ...e }));
  need(list.length >= 25 && new Set(list.map((e) => e.country)).size === list.length, `${list.length} countries`);
  sameish(old.entries.map((e) => e.country), list.map((e) => e.country), 'countries');
  sameish(old.entries.filter((e) => e.artist).map((e) => e.country), list.filter((e) => e.artist).map((e) => e.country), 'chosen acts');
  const link = `https://en.wikipedia.org/w/index.php?oldid=${page.revid}`;
  for (const e of list) {
    const was = old.entries.find((x) => x.country === e.country), c = names[e.country];
    const add = (kind, breaking, t, b) => fresh.push({ id: `${today}-${c.slug}-${kind}`, date: today, tag: e.country, cat: kind === 'line-up' ? 'main' : 'national', ...(breaking ? { breaking } : {}), ...(e.wiki ? { wiki: e.wiki, cap: [e.artist, e.artist] } : {}), ...(kind === 'line-up' ? {} : { flag: true }), auto: true, t, b, src: ['Wikipedia', link] });
    if (!was) { notes.push(`${c.en} joined`); add('line-up', true, [`${c.he} ברשימת המשתתפות של אירוויזיון 2027`, `${c.en} joins the Eurovision 2027 line-up`], ['המדינה נוספה לרשימת המשתתפות בבורגס.', 'The country has been added to the list of participants in Burgas.']); }
    const talked = news.some((n) => n.tag === e.country && n.t[1].includes(e.artist ?? '\0') && (!e.song || n.t[1].includes(e.song)));
    if (e.artist && !was?.artist && !talked) { notes.push(`${c.en}: ${e.artist}`); add('act', true, [`${c.he} בחרה: ${e.artist}${e.song ? ` עם ${e.song}` : ''}`, `${c.en} picks ${e.artist}${e.song ? ` with ${e.song}` : ''}`], ['הבחירה לאירוויזיון 2027 בבורגס הוכרזה.', 'The act for Eurovision 2027 in Burgas has been announced.']); }
    else if (e.artist && e.song && !was?.song && !talked) { notes.push(`${c.en} song: ${e.song}`); add('song', true, [`השיר של ${c.he} ב-2027: ${e.song}`, `${c.en}'s 2027 song is ${e.song}`], [`בביצוע ${e.artist}.`, `Performed by ${e.artist}.`]); }
    if (was?.artist && e.artist && was.artist !== e.artist) notes.push(`${c.en}: ${was.artist} is now ${e.artist}`);
  }
  save('next', { source: { title: page.title, revid: page.revid }, entries: list });
  const gone = old.entries.filter((x) => !list.some((e) => e.country === x.country));
  if (gone.length || list.length !== old.entries.length) warn(`the line-up changed: ${old.entries.length} to ${list.length} countries${gone.length ? `, gone: ${gone.map((x) => x.country)}` : ''}. Check the texts about absent countries.`);
});

await step('Contenders', async () => {
  const all = read('contenders');
  for (const id of Object.keys(sources)) await step(`Contenders ${id}`, async () => {
    const page = await settled(sources[id][0]), rows = contenders(id, page.html), was = all[id].rows;
    need(rows.length >= 4, 'list not found');
    rows.forEach((r) => { text(r.artist); if (r.song) text(r.song); });
    const kept = was.filter((r) => rows.some((x) => x.artist === r.artist)).length;
    need(kept >= was.length * 0.7, `only ${kept} of ${was.length} acts still listed`);
    if (JSON.stringify(rows) !== JSON.stringify(was)) notes.push(`${names[id].en}: list of ${rows.length} acts updated`);
    all[id] = { source: page.title, rows };
  });
  save('contenders', all);
});

await step('Junior and Young Musicians', async () => {
  const up = read('upcoming');
  for (const [k, title, act] of [['junior', 'Junior Eurovision Song Contest 2027', /^Artist/], ['musicians', 'Eurovision Young Musicians 2027', /^Performer/]]) await step(title, async () => {
    const c = up.contests.find((x) => x.k === k), list = participants((await settled(title)).html, act);
    sameish(c.entries.map((e) => e.c), list.map((e) => e.id), 'countries');
    const now = list.map((e) => { const was = c.entries.find((x) => x.c === e.id), d = e.date ?? was?.d; return { c: e.id, ...(e.artist ? { a: e.artist } : d ? { d } : {}) }; });
    const key = (l) => JSON.stringify([...l].sort((a, b) => a.c.localeCompare(b.c)));
    if (key(now) !== key(c.entries)) { notes.push(`${title}: ${c.entries.length} to ${now.length} countries`); c.entries = now; c.out = c.out.filter((x) => !now.some((e) => e.c === x)); }
  });
  save('upcoming', up, 1);
});

if (!dry) await step('Odds', async () => { await import('./odds.mjs'); });
if (fresh.length) save('news', [...fresh, ...news], 1);
save('updated', { at: today });
console.log(notes.length ? `Changes:\n- ${notes.join('\n- ')}` : 'No changes in the line-ups.');
if (dry && fresh.length) console.log(JSON.stringify(fresh, null, 1));
// Nothing at all could be read: fail loudly instead of publishing yesterday's site as new.
if (problems.filter((p) => /Kept/.test(p)).length >= 6) { console.log('Too many sources failed.'); process.exit(1); }
