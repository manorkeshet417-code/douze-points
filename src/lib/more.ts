// Lookups for the pages around the contest itself: sister contests, national selections, the next contest.
import tables from '../data/family-tables.json';
import nationalTables from '../data/national-tables.json';
import { allSongs, type Song } from './stats';
import { countryName, type Lang } from './i18n';
import { countryById } from './data';
export interface Row { year?: number; place?: string; city?: string; country?: string; artist?: string; song?: string; points?: string; instrument?: string; language?: string; venue?: string; participants?: string }
export interface Table { source: { title: string; revid: number }; rows: Row[] }
export const familyTables = tables as unknown as Record<string, Table>;
export const nationalData = nationalTables as unknown as Record<string, Table>;
const norm = (s: string) => s.normalize('NFD').replace(/[^\p{L}\p{N}]/gu, '').toLowerCase();
/** The main-contest entry behind a row. A December festival feeds the following year's contest, hence `ahead`. */
export const eurovisionEntry = (country: string | undefined, r: Row, ahead = 0): Song | undefined => {
  if (!r.year || !country) return undefined;
  const own = allSongs.filter((s) => s.c.series === 'main' && s.e.country === country && s.c.year >= r.year! && s.c.year <= r.year! + ahead);
  return own.find((s) => r.song && norm(s.e.song) === norm(r.song)) ?? own.find((s) => r.artist && norm(s.e.artist) === norm(r.artist));
};
const places: Record<string, string> = { 'Various countries': 'מדינות שונות', Czechoslovakia: 'צ׳כוסלובקיה', 'Soviet Union': 'ברית המועצות', Cuba: 'קובה', Tajikistan: 'טג׳יקיסטן', Kyrgyzstan: 'קירגיזסטן', Brazil: 'ברזיל', China: 'סין', Colombia: 'קולומביה', Egypt: 'מצרים', Ethiopia: 'אתיופיה', India: 'הודו', Kenya: 'קניה', Madagascar: 'מדגסקר', Qatar: 'קטאר', 'Saudi Arabia': 'ערב הסעודית', 'South Africa': 'דרום אפריקה', 'United Arab Emirates': 'איחוד האמירויות', 'United States': 'ארצות הברית', Uzbekistan: 'אוזבקיסטן', Venezuela: 'ונצואלה', Oklahoma: 'אוקלהומה', Colorado: 'קולורדו', Kentucky: 'קנטקי', Texas: 'טקסס', Tennessee: 'טנסי', Washington: 'וושינגטון', Alabama: 'אלבמה', Connecticut: 'קונטיקט', 'North Dakota': 'צפון דקוטה', 'American Samoa': 'סמואה האמריקאית', 'East Germany': 'מזרח גרמניה' };
/** Known country id, or '@Name' for places outside the site's country list. */
export const placeName = (lang: Lang, id: string) => id[0] === '@' ? (lang === 'he' ? places[id.slice(1)] ?? id.slice(1) : id.slice(1)) : countryName(lang, id);
export const known = (id?: string) => !!id && countryById.has(id);
/** "13 February 2027", "January 2027" -> the reader's language. */
export const looseDate = (lang: Lang, s: string) => {
  const m = s.match(/^(?:(\d{1,2}) )?([A-Z][a-z]+) (\d{4})$/);
  if (!m) return s;
  const d = new Date(`${m[1] ?? 1} ${m[2]} ${m[3]} UTC`);
  return new Intl.DateTimeFormat(lang === 'he' ? 'he-IL' : 'en-GB', { day: m[1] ? 'numeric' : undefined, month: 'long', year: 'numeric', timeZone: 'UTC' }).format(d);
};
