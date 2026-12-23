// Checks the built site: every internal link and image exists, and no page shows a leftover like "undefined".
import { readFileSync, readdirSync } from 'node:fs';
import { join, sep } from 'node:path';
const base = `/${(process.env.BASE_PATH ?? '').replace(/^\/|\/$/g, '')}/`.replace('//', '/');
const files = readdirSync('dist', { recursive: true, withFileTypes: true }).filter((f) => f.isFile()).map((f) => join(f.parentPath, f.name));
const have = new Set(files.map((f) => f.split(sep).slice(1).join('/')));
let links = 0; const bad = [];
const pages = files.filter((f) => f.endsWith('.html'));
for (const f of pages) {
  const h = readFileSync(f, 'utf8'), ids = new Set([...h.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]));
  for (const u of new Set([...h.matchAll(/(?:href|src)="(\/[^"#?]*)/g)].map((m) => m[1]))) {
    links++;
    if (!u.startsWith(base) || !have.has(decodeURIComponent(u.slice(base.length)) + (u.endsWith('/') ? 'index.html' : ''))) bad.push(`${f}: ${u}`);
  }
  for (const m of h.matchAll(/href="#([^"]+)"/g)) if (!ids.has(m[1])) bad.push(`${f}: #${m[1]}`);
  const text = h.replace(/<(script|style)[\s\S]*?<\/\1>|<[^>]+>/g, ' ');
  for (const w of ['undefined', 'NaN', '[object', '{n}', '{j}']) if (text.includes(w)) bad.push(`${f}: text "${w}"`);
}
console.log(`${pages.length} pages, ${links} links, ${bad.length} problems\n${bad.slice(0, 20).join('\n')}`);
process.exitCode = bad.length || pages.length < 4500 ? 1 : 0;
