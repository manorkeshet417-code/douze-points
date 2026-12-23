import { defineConfig } from 'astro/config';
// SITE and BASE_PATH are set when publishing, e.g. https://name.github.io and /repository. Locally the site sits at the root.
const base = `/${(process.env.BASE_PATH ?? '').replace(/^\/|\/$/g, '')}/`.replace('//', '/');
export default defineConfig({ trailingSlash: 'always', site: process.env.SITE || undefined, base });
