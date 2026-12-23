import countriesJson from '../data/countries.json';

export type Round = 'qual' | 'semi1' | 'semi2' | 'final';
export type VoteType = 'all' | 'jury' | 'tele' | 'kids' | 'expert';
export type Series = 'main' | 'junior' | 'asia';
export interface Entry {
  country: string; artist: string; song: string;
  artistWiki: string | null; songWiki: string | null; songNative: string | null; songLang: string | null;
  languages: string[]; writers: string[]; conductor: string | null; broadcaster: string | null;
}
export interface Result { entry: number; ro: number | null; points: number | null; place: number | null; jury?: number; tele?: number; kids?: number; expert?: number }
export interface RoundData { results: Result[]; votes: Partial<Record<VoteType, Record<string, Record<string, number>>>> }
export interface Contest {
  year: number; series: Series; cancelled: boolean;
  source: { title: string; revid: number };
  dates: Record<Exclude<Round, 'qual'>, string | null>;
  venue: string | null; venueWiki: string | null; city: string | null; host: string | null;
  broadcaster: string | null; presenters: string[];
  crew: Record<'director' | 'producer' | 'music' | 'supervisor', string[]>;
  debut: string[]; returning: string[]; absent: string[];
  spokespersons: Record<string, string>; commentators: [string, string[]][]; awards: [string, number][];
  entries: Entry[]; rounds: Partial<Record<Round, RoundData>>;
}

const files = import.meta.glob<Contest>('../data/contests/*.json', { eager: true, import: 'default' });
export const contests: Contest[] = Object.values(files).sort((a, b) => a.year - b.year);
const byYear = (m: Record<string, Contest>) => Object.values(m).sort((a, b) => a.year - b.year);
export const junior = byYear(import.meta.glob<Contest>('../data/junior/*.json', { eager: true, import: 'default' }));
export const asia = byYear(import.meta.glob<Contest>('../data/asia/*.json', { eager: true, import: 'default' }));
export const inSeries: Record<Series, Contest[]> = { main: contests, junior, asia };
export const allContests = [...contests, ...junior, ...asia];
/** The main contest sits at the site root; the others under their own folder. */
export const contestPath = (c: { series: Series; year: number }) => `${c.series === 'main' ? '' : `${c.series}/`}${c.year}/`;
export const countries = countriesJson;
export const countryById = new Map(countries.map((c) => [c.id, c]));

export const winners = (c: Contest) =>
  (c.rounds.final?.results ?? []).filter((r) => r.place === 1).map((r) => ({ ...r, e: c.entries[r.entry] }));

/** Ranked first; entries without a published place keep their running order at the end. */
export const ranked = (r: RoundData) =>
  [...r.results].sort((a, b) => (a.place ?? 999) - (b.place ?? 999) || (a.ro ?? 0) - (b.ro ?? 0));

export const decade = (y: number) => Math.floor(y / 10) * 10;
