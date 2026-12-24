import { news } from '../../lib/news';
import { allSongs } from '../../lib/stats';
import { allContests, contestPath, countries } from '../../lib/data';
import family from '../../data/family.json';
import upcoming from '../../data/upcoming.json';
import next from '../../data/next.json';
import national from '../../data/national.json';
import { v } from '../../lib/copy2';
import { countryById } from '../../lib/data';
import { langPaths, seriesName, songName, artistName, heName, cityName, type Lang } from '../../lib/i18n';
export const getStaticPaths = langPaths;
/** [path, title, subtitle, country id, year, rank weight, extra searchable words] */
export const GET = ({ props }: { props: { lang: Lang } }) => {
  const { lang } = props;
  const rows = [
    ...countries.map((c) => [`countries/${c.slug}/`, c[lang], '', c.id, 0, 3, `${c.en} ${c.he}`]),
    ...allContests.map((c) => [contestPath(c), `${c.series === 'main' ? '' : `${seriesName(lang, c.series)}, `}${cityName(lang, c.city ?? '')} ${c.year}`, '', c.host ?? '', c.year, 2, `${c.city} ${cityName('he', c.city ?? '')} ${c.year} ${seriesName('he', c.series)} ${seriesName('en', c.series)}`]),
    ...(['junior', 'asia', 'news', 'odds', 'national', 'hosts', 'guide', 'quiz', 'videos'] as const).map((k) => [`${k}/`, k === 'junior' || k === 'asia' ? seriesName(lang, k) : v[lang][k], '', '', 0, 3, `${v.he[k]} ${v.en[k]}`]),
    ['my-points/', v[lang].ptTitle, '', '', 0, 3, `${v.he.ptTitle} ${v.en.ptTitle}`], ['compare/', v[lang].cmpTitle, '', '', 0, 3, `${v.he.cmpTitle} ${v.en.cmpTitle}`],
    ...news.map((n) => [`news/${n.id}/`, n.t[lang === 'he' ? 0 : 1], '', n.tag ?? '', 0, 1, n.t.join(' ')]),
    ['upcoming/', v[lang].upTitle, '', '', 0, 4, `${v.he.upTitle} ${v.en.upTitle} 2027`],
    ...upcoming.contests.map((c) => [c.path, c.name[lang === 'he' ? 0 : 1], '', c.host ?? '', 0, 3, c.name.join(' ')]),
    ...next.entries.map((e) => [`2027/${countryById.get(e.country)!.slug}/`, `${countryById.get(e.country)![lang]}, ${v[lang].nextTitle}`, '', e.country, 2027, 1, `${e.artist ?? ''} ${e.song ?? ''} Eurovision אירוויזיון`]),
    ['2027/', v[lang].nextTitle, '', 'bg', 2027, 3, 'Burgas בורגס'],
    ...family.map((f) => [`contests/${f.slug}/`, f.name[lang === 'he' ? 0 : 1], '', '', 0, 3, f.name.join(' ')]),
    ...national.map((n) => [`national/${countryById.get(n.id)!.slug}/`, n.name[lang === 'he' ? 0 : 1], '', n.id, 0, 2, n.name.join(' ')]),
    ...allSongs.map((s) => [s.path, songName(lang, s.e), artistName(lang, s.e) + (s.c.series === 'main' ? '' : ` (${seriesName(lang, s.c.series)})`), s.e.country, s.c.year, s.final?.place === 1 ? 1 : 0,
      [...new Set([s.e.song, s.e.songNative, heName('he', s.e.songWiki), s.e.artist, artistName('he', s.e)])].filter(Boolean).join(' ')]),
  ];
  return new Response(JSON.stringify(rows), { headers: { 'Content-Type': 'application/json' } });
};
