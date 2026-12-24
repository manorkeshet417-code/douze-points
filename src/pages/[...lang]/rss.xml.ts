import { news } from '../../lib/news';
import { t, href, langPaths, type Lang } from '../../lib/i18n';
import { v } from '../../lib/copy2';
export const getStaticPaths = langPaths;
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
export const GET = ({ props, site }: { props: { lang: Lang }; site?: URL }) => {
  const { lang } = props, i = lang === 'he' ? 0 : 1, at = (p: string) => new URL(href(lang, p), site ?? 'http://localhost:4321').href;
  const items = news.slice(0, 30).map((n) => `<item><title>${esc(n.t[i])}</title><link>${at(`news/${n.id}/`)}</link><guid>${at(`news/${n.id}/`)}</guid><pubDate>${new Date(`${n.date}T09:00:00Z`).toUTCString()}</pubDate><description>${esc(n.b[i])}</description></item>`).join('');
  return new Response(`<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>${esc(`${t[lang].site} | ${v[lang].news}`)}</title><link>${at('news/')}</link><description>${esc(v[lang].newsText)}</description><language>${lang}</language>${items}</channel></rss>`, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } });
};
