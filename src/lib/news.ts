import data from '../data/news.json';
import road from '../data/road.json';
import next from '../data/next.json';
import updated from '../data/updated.json';
import { photo, artistPhoto, type Photo } from './images';
import { songsOf } from './stats';
import { looseDate } from './more';
import { artistName, countryName, type Lang } from './i18n';
import { v } from './copy2';
type Two = [string, string];
export type Cat = 'main' | 'national' | 'junior' | 'asia';
export interface Story { id: string; date: string; tag: string | null; cat: Cat; breaking?: boolean; auto?: boolean; flag?: boolean; t: Two; b: Two; body?: Two[]; wiki?: string; cap?: Two; src: Two; more?: Two[] }
export const news = data as unknown as Story[];
export const cats: Cat[] = ['main', 'national', 'junior', 'asia'];
/** A story stays breaking for two days. Pages hide the label in the browser when the time is up. */
export const BREAKING_HOURS = 48;
export const breakingEnds = (n: Story) => Date.parse(`${n.date}T00:00:00Z`) + BREAKING_HOURS * 3600e3;
export const isBreaking = (n: Story) => !!n.breaking && breakingEnds(n) > Date.now();
/** The chosen photo, or the country's latest act that has one. The caption always says who is in it. */
export const newsPhoto = (lang: Lang, n: Story): { p: Photo; caption: string } | undefined => {
  const own = photo(n.wiki);
  if (own) return { p: own, caption: n.cap?.[lang === 'he' ? 0 : 1] ?? n.wiki! };
  // A story about a new act never borrows a photo of someone else.
  const x = n.tag && !n.flag ? [...songsOf(n.tag)].reverse().find((s) => artistPhoto(s.e)) : undefined;
  return x && { p: artistPhoto(x.e)!, caption: `${artistName(lang, x.e)}, ${countryName(lang, n.tag!)} ${x.c.year}` };
};
/** What is coming up: the published dates of the national finals and announcements. */
export const agenda = (lang: Lang, max: number) => {
  const all: { d: string; c: string; w: string }[] = [];
  for (const [c, r] of Object.entries(road as unknown as Record<string, { shows?: [string, string, string][] }>)) for (const s of r.shows ?? []) all.push({ d: s[0], c, w: s[lang === 'he' ? 1 : 2] });
  for (const e of next.entries) if (e.date) all.push({ d: e.date, c: e.country, w: e.artist ? v[lang].col.song : v[lang].pending });
  return all.filter((x) => /^\d/.test(x.d) && Date.parse(`${x.d} UTC`) >= Date.parse(updated.at)).sort((a, b) => Date.parse(a.d) - Date.parse(b.d)).slice(0, max).map((x) => ({ ...x, text: looseDate(lang, x.d) }));
};
