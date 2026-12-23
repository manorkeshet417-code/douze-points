// Hebrew names of artists, songs, venues and presenters, from Wikipedia's own language links.
// Redirects are NOT followed: a song that redirects to its singer would get the singer's name.
import { readFileSync, writeFileSync, readdirSync, existsSync } from 'node:fs';
const cache = '.cache/langlinks.json';
const got = existsSync(cache) ? JSON.parse(readFileSync(cache, 'utf8')) : {};
const titles = new Set();
for (const path of ['contests', 'junior', 'asia'].filter((d) => existsSync(`src/data/${d}`)).flatMap((d) => readdirSync(`src/data/${d}`).map((f) => `src/data/${d}/${f}`))) {
  const c = JSON.parse(readFileSync(path, 'utf8'));
  for (const t of [c.venueWiki, ...c.entries.flatMap((e) => [e.artistWiki, e.songWiki])]) if (t) titles.add(t);
}
const todo = [...titles].filter((t) => !(t in got));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
for (let i = 0; i < todo.length; i += 50) {
  const batch = todo.slice(i, i + 50);
  const url = 'https://en.wikipedia.org/w/api.php?' + new URLSearchParams({ action: 'query', prop: 'langlinks', lllang: 'he', lllimit: '500', titles: batch.join('|'), format: 'json', formatversion: '2' });
  for (let a = 1; ; a++) {
    const r = await fetch(url, { headers: { 'User-Agent': 'fan-site-builder/0.1' } });
    if (r.ok) {
      const q = (await r.json()).query;
      const back = new Map((q.normalized ?? []).map((n) => [n.to, n.from]));
      for (const t of batch) got[t] = null;
      for (const p of q.pages) got[back.get(p.title) ?? p.title] = p.langlinks?.[0]?.title ?? null;
      break;
    }
    if (a === 6) throw new Error(`HTTP ${r.status}`);
    await sleep((Number(r.headers.get('retry-after')) || 5 * a) * 1000);
  }
  writeFileSync(cache, JSON.stringify(got));
  await sleep(1000);
}
const out = {};
for (const t of [...titles].sort()) if (got[t]) out[t] = got[t].replace(/\s*\([^)]*\)$/, '');
writeFileSync('src/data/names-he.json', JSON.stringify(out, null, 0));
console.log(`${titles.size} titles, ${Object.keys(out).length} with a Hebrew name`);
