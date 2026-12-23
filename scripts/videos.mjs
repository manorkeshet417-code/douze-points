// YouTube videos for songs. IDs come from Wikidata (P1651, CC0) through each song's Wikipedia article,
// then YouTube's own oEmbed endpoint confirms the video still exists and may be embedded.
import { readFileSync, writeFileSync, readdirSync, existsSync } from 'node:fs';
const cache = '.cache/videos.json';
const got = existsSync(cache) ? JSON.parse(readFileSync(cache, 'utf8')) : { ids: {}, embed: {} };
const titles = new Set();
for (const dir of ['src/data/contests', 'src/data/junior', 'src/data/asia']) if (existsSync(dir)) for (const f of readdirSync(dir))
  for (const e of JSON.parse(readFileSync(`${dir}/${f}`, 'utf8')).entries) if (e.songWiki) titles.add(e.songWiki);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const UA = { 'User-Agent': 'fan-site-builder/0.1' };
const todo = [...titles].filter((t) => !(t in got.ids));
for (let i = 0; i < todo.length; i += 50) {
  const batch = todo.slice(i, i + 50);
  const url = 'https://www.wikidata.org/w/api.php?' + new URLSearchParams({ action: 'wbgetentities', sites: 'enwiki', titles: batch.join('|'), props: 'claims|sitelinks', sitefilter: 'enwiki', format: 'json' });
  for (let a = 1; ; a++) {
    const r = await fetch(url, { headers: UA });
    if (r.ok) {
      const j = await r.json();
      for (const t of batch) got.ids[t] = [];
      for (const e of Object.values(j.entities ?? {})) { const t = e.sitelinks?.enwiki?.title; if (t) got.ids[t] = (e.claims?.P1651 ?? []).filter((c) => c.rank !== 'deprecated').map((c) => c.mainsnak.datavalue?.value).filter(Boolean); }
      break;
    }
    if (a === 6) throw new Error(`HTTP ${r.status}`);
    await sleep((Number(r.headers.get('retry-after')) || 5 * a) * 1000);
  }
  writeFileSync(cache, JSON.stringify(got));
  await sleep(1000);
}
const ids = [...new Set([...titles].flatMap((t) => got.ids[t] ?? []))].filter((v) => !(v in got.embed));
const queue = [...ids];
await Promise.all(Array.from({ length: 4 }, async () => {
  for (let v; (v = queue.pop()); ) {
    const r = await fetch(`https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(`https://www.youtube.com/watch?v=${v}`)}`);
    if (r.status === 429) { queue.push(v); await sleep(20000); continue; }
    if (Object.keys(got.embed).length % 50 === 0) writeFileSync(cache, JSON.stringify(got));
    got.embed[v] = r.ok ? (({ title, author_name }) => ({ title, by: author_name }))(await r.json()) : null;
  }
}));
writeFileSync(cache, JSON.stringify(got));
const out = {};
for (const t of [...titles].sort()) { const ok = (got.ids[t] ?? []).filter((v) => got.embed[v]); const best = ok.find((v) => /eurovision/i.test(got.embed[v].by)) ?? ok[0]; if (best) out[t] = [best, got.embed[best].by]; }
writeFileSync('src/data/videos.json', JSON.stringify(out));
console.log(`${titles.size} song articles, ${ids.length} videos checked, ${Object.keys(out).length} songs with an embeddable video`);
