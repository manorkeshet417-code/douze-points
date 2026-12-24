import { defineConfig } from 'astro/config';
import { writeFileSync } from 'node:fs';
// SITE and BASE_PATH are set when publishing, e.g. https://name.github.io and /repository. Locally the site sits at the root.
const base = `/${(process.env.BASE_PATH ?? '').replace(/^\/|\/$/g, '')}/`.replace('//', '/'), site = process.env.SITE || undefined;
/** Lists every page for search engines once the site is built for publishing. */
const sitemap = { name: 'sitemap', hooks: { 'astro:build:done': ({ dir, pages }) => {
  if (!site) return;
  const urls = pages.map((p) => p.pathname).filter((p) => !p.startsWith('404')).map((p) => `<url><loc>${new URL(base + p, site).href}</loc></url>`);
  writeFileSync(new URL('sitemap.xml', dir), `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.join('')}</urlset>`);
} } };
export default defineConfig({ trailingSlash: 'always', site, base, integrations: [sitemap] });
