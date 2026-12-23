// Shared helpers: reading Wikipedia politely and turning its tables into grids.
import * as cheerio from 'cheerio';
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
const UA = { 'User-Agent': 'fan-site-builder/0.1' };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
export async function api(params) {
  for (let a = 1; ; a++) {
    const r = await fetch('https://en.wikipedia.org/w/api.php?' + new URLSearchParams({ format: 'json', formatversion: '2', ...params }), { headers: UA, signal: AbortSignal.timeout(30000) }).catch(() => null);
    const j = r?.ok ? await r.json() : null;
    if (j && !j.error) return j;
    const wait = Number(r?.headers.get('retry-after')) || 5 * a;
    if (a === 5 || wait > 300 || j?.error?.code === 'missingtitle') throw new Error(`Wikipedia: ${j?.error?.info ?? `HTTP ${r?.status}`}`);
    await sleep(wait * 1000);
  }
}
/**
 * The newest version of an article that stood for at least `hours` before being changed.
 * Vandalism and mistakes are usually undone sooner, so they never reach the site.
 */
export async function settled(title, hours = 3) {
  // WIKI_CACHE=folder keeps the articles between runs, for testing without asking Wikipedia again.
  const dir = process.env.WIKI_CACHE, file = dir && `${dir}/${title.replace(/\W+/g, '-')}.json`;
  if (file && existsSync(file)) return JSON.parse(readFileSync(file, 'utf8'));
  const q = await api({ action: 'query', prop: 'revisions', titles: title, redirects: '1', rvlimit: '100', rvprop: 'ids|timestamp' });
  const revs = q.query.pages[0].revisions;
  if (!revs) throw new Error(`no article: ${title}`);
  let next = Date.now();
  let pick = null;
  for (const r of revs) { const at = Date.parse(r.timestamp); if (next - at >= hours * 3600e3) { pick = r; break; } next = at; }
  if (!pick) throw new Error(`no settled version of ${title}`);
  await sleep(1000);
  const j = await api({ action: 'parse', oldid: String(pick.revid), prop: 'text' });
  const page = { title: j.parse.title, revid: pick.revid, html: j.parse.text };
  if (file) { mkdirSync(dir, { recursive: true }); writeFileSync(file, JSON.stringify(page)); }
  return page;
}
const countries = JSON.parse(readFileSync('src/data/countries.json', 'utf8'));
const ids = new Map(countries.map((c) => [c.en.toLowerCase(), c.id]));
for (const [k, v] of Object.entries({ macedonia: 'mk', 'czech republic': 'cz', türkiye: 'tr' })) ids.set(k, v);
export const clean = (s) => s.replace(/\[[^\]]*\]/g, '').replace(/[\u00a0\s]+/g, ' ').replace(/[†‡◁]/g, '').trim();
export const countryId = (s) => ids.get(clean(s).toLowerCase());
/** Every wikitable as { cap, grid }, where grid cells are { t: text, link: article title, bg: style } with spans filled in. */
export function tables(html) {
  const $ = cheerio.load(html);
  $('style, link, sup, .noprint, [style*="display:none"], [style*="display: none"]').remove();
  $('br').replaceWith(' / ');
  return $('table.wikitable').toArray().map((table) => {
    const grid = [];
    $(table).find('tr').each((r, tr) => {
      grid[r] ??= []; let c = 0;
      $(tr).children('td,th').each((_, cell) => {
        while (grid[r][c]) c++;
        const R = parseInt($(cell).attr('rowspan')) || 1, K = parseInt($(cell).attr('colspan')) || 1;
        const a = $(cell).find('a[href^="/wiki/"]').not('.new').first().attr('href');
        const v = { t: clean($(cell).text()).replace(/^\/ | \/$/g, ''), link: a && !/^\/wiki\/[A-Z][a-z]+:/.test(a) ? decodeURIComponent(a.slice(6).split('#')[0]).replace(/_/g, ' ') : null, bg: `${$(cell).attr('style') ?? ''}${$(tr).attr('style') ?? ''}` };
        for (let y = 0; y < R; y++) for (let x = 0; x < K; x++) (grid[r + y] ??= [])[c + x] = v;
        c += K;
      });
    });
    return { cap: clean($(table).find('caption').text()), grid };
  });
}
export const unquote = (s) => { const m = s.match(/^["“„](.+?)["”“]/); return (m ? m[1] : s).trim(); };
