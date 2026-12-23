// Caches the other Wikipedia pages the site draws on (CC BY-SA 4.0). Usage: node scripts/fetch-extra.mjs [--force]
import { mkdir, writeFile, access } from 'node:fs/promises';
const force = process.argv.includes('--force');
const junior = Array.from({ length: 24 }, (_, i) => [`junior/${2003 + i}`, `Junior Eurovision Song Contest ${2003 + i}`]);
const pages = [
  ['esc-2027', 'Eurovision Song Contest 2027'],
  ['asia-2026', 'Eurovision Song Contest Asia 2026'], ['asia', 'Eurovision Song Contest Asia'],
  ...junior,
  ...['Eurovision Young Musicians', 'Eurovision Young Dancers', 'Eurovision Choir', 'Eurovision Dance Contest', 'American Song Contest', 'Intervision Song Contest', 'Intervision 2025', 'Turkvision Song Contest',
    'Congratulations: 50 Years of the Eurovision Song Contest', "Eurovision Song Contest's Greatest Hits", 'Eurovision: Europe Shine a Light', 'ABU TV Song Festival', 'Eurovision Magic Circus Show', 'OGAE', 'Eurovision Song Contest: The Story of Fire Saga'].map((t) => [`family/${t.replace(/[^\w]+/g, '-')}`, t]),
  ...['Melodifestivalen', 'Festival di Sanremo', 'Dansk Melodi Grand Prix', 'Melodi Grand Prix', 'Uuden Musiikin Kilpailu', 'Eesti Laul', 'Festivali i Këngës', 'Festival da Canção', 'Benidorm Fest', 'Söngvakeppnin', 'Supernova (Latvian TV series)', 'Dora (music festival)', 'HaKokhav HaBa', 'Kdam Eurovision', 'Vidbir', 'Evrovizijska Melodija', 'Pesma za Evroviziju', 'Selecția Națională', 'Malta Eurovision Song Contest', 'Una voce per San Marino', 'Eurosong (Irish TV series)', 'Eurovizija.LT', 'Nationaal Songfestival', 'Eurosong (Belgian TV programme)', 'Eurovision: You Decide', 'Unser Lied für', 'Montesong', 'A Dal', 'Depi Evratesil', 'Luxembourg Song Contest', 'Bulgarian National Selection', 'ESCZ', 'Wielki finał polskich kwalifikacji', 'Vienna Calling – Wer singt für Österreich?', 'Destination Eurovision', 'C\'est vous qui décidez'].map((t) => [`national/${t.replace(/[^\p{L}\p{N}]+/gu, '-')}`, t]),
];
for (const d of ['junior', 'family', 'national']) await mkdir(`.cache/extra/${d}`, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const missing = [];
for (const [file, title] of pages) {
  const path = `.cache/extra/${file}.json`;
  if (!force && (await access(path).then(() => true, () => false))) continue;
  const url = 'https://en.wikipedia.org/w/api.php?' + new URLSearchParams({ action: 'parse', page: title, prop: 'text|revid', redirects: '1', format: 'json', formatversion: '2' });
  for (let a = 1; ; a++) {
    const r = await fetch(url, { headers: { 'User-Agent': 'fan-site-builder/0.1' } });
    const j = r.ok ? await r.json() : null;
    if (j?.parse) { await writeFile(path, JSON.stringify({ title: j.parse.title, revid: j.parse.revid, html: j.parse.text })); console.log('ok', file, '=>', j.parse.title); break; }
    if (j?.error) { missing.push(title); console.log('missing', title); break; }
    if (a === 8) throw new Error(`${title}: HTTP ${r.status}`);
    // Honour the server's own back-off.
    await sleep((Number(r.headers.get('retry-after')) || 5 * a) * 1000);
  }
  await sleep(1500);
}
console.log('done; missing:', missing);
