// Fetches the rendered English Wikipedia page of every contest into .cache/ (CC BY-SA 4.0).
// Usage: node scripts/fetch.mjs [--force] [year...]
import { mkdir, writeFile, access } from 'node:fs/promises';
const args = process.argv.slice(2);
const force = args.includes('--force');
const picked = args.filter((a) => /^\d{4}$/.test(a)).map(Number);
const LAST = 2026;
const years = picked.length ? picked : Array.from({ length: LAST - 1955 }, (_, i) => 1956 + i);
await mkdir('.cache/pages', { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
for (const y of years) {
  const file = `.cache/pages/${y}.json`;
  if (!force && (await access(file).then(() => true, () => false))) continue;
  const url = `https://en.wikipedia.org/w/api.php?action=parse&page=Eurovision_Song_Contest_${y}&prop=text|revid|displaytitle&redirects=1&format=json&formatversion=2`;
  for (let attempt = 1; ; attempt++) {
    const r = await fetch(url, { headers: { 'User-Agent': 'fan-site-builder/0.1' } });
    const j = r.ok ? await r.json() : null;
    if (j?.parse) {
      await writeFile(file, JSON.stringify({ title: j.parse.title, revid: j.parse.revid, html: j.parse.text }));
      console.log(y, j.parse.title, j.parse.revid);
      break;
    }
    if (attempt === 6) throw new Error(`${y}: HTTP ${r.status}`);
    // Honour the server's own back-off; never go faster than it asks.
    const wait = Number(r.headers.get('retry-after')) || 5 * attempt;
    console.log(y, `HTTP ${r.status}, waiting ${wait}s`);
    await sleep(wait * 1000);
  }
  await sleep(1500);
}
