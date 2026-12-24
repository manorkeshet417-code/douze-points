// The frequent check: looks for new headlines on Eurovisionworld and eurovision.com. Runs every few minutes in GitHub Actions.
// We keep only each headline, its date and its link. No article text and no pictures are copied.
// A few Eurovisionworld pages are only watched for changes: a change starts our own update, which reads its own sources.
import { readFileSync, writeFileSync, appendFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
const FILE = 'src/data/headlines.json', KEEP = 40, HOUR = 3600e3;
const old = existsSync(FILE) ? JSON.parse(readFileSync(FILE, 'utf8')) : { items: [], pages: {}, pagesAt: 0 };
const countries = JSON.parse(readFileSync('src/data/countries.json', 'utf8'));
const get = async (url) => {
  const r = await fetch(url, { headers: { 'User-Agent': 'fan-site-builder/0.1' }, signal: AbortSignal.timeout(20000) });
  if (!r.ok) throw new Error(`HTTP ${r.status} ${url}`);
  return r.text();
};
const named = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };
const plain = (s) => s.replace(/<!\[CDATA\[|\]\]>/g, '').replace(/&(?:#(\d+)|#x([\da-f]+)|(\w+));/gi, (m, d, h, n) => (d ? String.fromCodePoint(+d) : h ? String.fromCodePoint(parseInt(h, 16)) : named[n] ?? m)).replace(/\s+/g, ' ').trim();
const flag = (t) => countries.find((c) => new RegExp(`(^|[^\\p{L}])${c.en}($|[^\\p{L}])`, 'u').test(t))?.id ?? null;
const item = (from, title, url, date) => ({ from, title, url, date, tag: flag(title) });
const fine = (x, root) => x.title.length > 5 && x.title.length < 200 && x.url.startsWith(root) && !Number.isNaN(Date.parse(x.date));
const known = new Set(old.items.map((x) => x.url)), fresh = [], failed = [];
const attempt = async (name, f) => { try { await f(); } catch (e) { failed.push(name); console.log(`${process.env.GITHUB_ACTIONS ? '::warning::' : ''}${name}: ${e.message}`); } };

await attempt('Eurovisionworld', async () => {
  const xml = await get('https://eurovisionworld.com/feed');
  const list = [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)].map(([, x]) => {
    const f = (k) => plain(x.match(new RegExp(`<${k}[^>]*>([\\s\\S]*?)</${k}>`))?.[1] ?? '');
    const d = new Date(f('pubDate'));
    return item('Eurovisionworld', f('title'), f('link'), Number.isNaN(+d) ? '' : d.toISOString());
  }).filter((x) => fine(x, 'https://eurovisionworld.com/'));
  if (!list.length) throw new Error('the feed has no items');
  fresh.push(...list.filter((x) => !known.has(x.url)));
});
await attempt('eurovision.com', async () => {
  const html = await get('https://www.eurovision.com/stories/');
  const list = [...html.matchAll(/<a[^>]*href="(https:\/\/www\.eurovision\.com\/stories\/[^"/]+\/)"[^>]*>([\s\S]*?)<\/a>/g)].map(([, url, x]) => [url, plain((x.match(/<h\d[^>]*>([\s\S]*?)<\/h\d>/)?.[1] ?? '').replace(/<[^>]+>/g, ' '))]).filter(([, t]) => t);
  if (!list.length) throw new Error('no stories found on the page');
  const add = [...new Map(list).entries()].filter(([u]) => !known.has(u));
  if (!add.length) return;
  // The story list shows no dates; the sitemap has them, and is only read when there is something new.
  const map = await get('https://www.eurovision.com/sitemap.xml').catch(() => '');
  for (const [url, title] of add) {
    const day = map.split(`<loc>${url}</loc>`)[1]?.match(/<lastmod>([\d-]+)/)?.[1], now = new Date().toISOString();
    const x = item('eurovision.com', title, url, day && day < now.slice(0, 10) ? `${day}T12:00:00.000Z` : now);
    if (fine(x, 'https://www.eurovision.com/')) fresh.push(x);
  }
});
// Letters only, so countdowns and changing numbers do not count as a change.
const pages = { ...old.pages }; let moved = [];
// These pages are read about once an hour, not on every run.
if (!old.pagesAt || (new Date().getUTCMinutes() < 10 && Date.now() - old.pagesAt >= 2 * HOUR)) for (const p of ['eurovision/2027', 'eurovision/2027/event', 'national/2027']) await attempt(p, async () => {
  const html = await get(`https://eurovisionworld.com/${p}`);
  const main = html.replace(/<(script|style|nav|header|footer|aside)[\s\S]*?<\/\1>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/[^\p{L}]+/gu, ' ');
  const h = createHash('sha1').update(main).digest('hex').slice(0, 12);
  if (pages[p] !== h) { moved.push(p); pages[p] = h; }
});
const changed = fresh.length > 0 || moved.length > 0;
if (changed) {
  const items = [...fresh, ...old.items].sort((a, b) => b.date.localeCompare(a.date)).slice(0, KEEP);
  writeFileSync(FILE, JSON.stringify({ pagesAt: moved.length ? Date.now() : old.pagesAt, pages, items }, null, 1) + '\n');
}
console.log(changed ? `New: ${fresh.map((x) => `${x.from}: ${x.title}`).join(' | ') || '-'}; changed pages: ${moved.join(', ') || '-'}` : 'Nothing new.');
if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, `changed=${changed}\n`);
if (failed.includes('Eurovisionworld') && failed.includes('eurovision.com')) process.exit(1);
