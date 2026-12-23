import namesHe from '../data/names-he.json';
import { countryById, type Series } from './data';

export type Lang = 'he' | 'en';
export const langs: Lang[] = ['en', 'he'];
/** English is the default and lives at the root; Hebrew is under /he/. */
export const langParam = (lang: Lang) => (lang === 'he' ? 'he' : undefined);
export const href = (lang: Lang, path = '') => `${import.meta.env.BASE_URL}${lang === 'he' ? 'he/' : ''}${path}`;
export const langPaths = () => langs.map((lang) => ({ params: { lang: langParam(lang) }, props: { lang } }));

const names = namesHe as Record<string, string>;

const cities: Record<string, string> = {
  Lugano: 'לוגאנו', Frankfurt: 'פרנקפורט', Hilversum: 'הילברסום', Cannes: 'קאן', London: 'לונדון', 'Luxembourg City': 'לוקסמבורג', Luxembourg: 'לוקסמבורג',
  Copenhagen: 'קופנהגן', Naples: 'נאפולי', Vienna: 'וינה', Madrid: 'מדריד', Amsterdam: 'אמסטרדם', Dublin: 'דבלין', Edinburgh: 'אדינבורו',
  Brighton: 'ברייטון', Stockholm: 'סטוקהולם', 'The Hague': 'האג', Paris: 'פריז', Jerusalem: 'ירושלים', Harrogate: 'הארוגייט', Munich: 'מינכן',
  Gothenburg: 'גטבורג', Bergen: 'ברגן', Brussels: 'בריסל', Lausanne: 'לוזאן', Zagreb: 'זאגרב', Rome: 'רומא', Malmö: 'מאלמה', Millstreet: 'מילסטריט',
  Oslo: 'אוסלו', Birmingham: 'ברמינגהם', Tallinn: 'טאלין', Riga: 'ריגה', Istanbul: 'איסטנבול', Kyiv: 'קייב', Athens: 'אתונה', Helsinki: 'הלסינקי',
  Belgrade: 'בלגרד', Moscow: 'מוסקבה', Bærum: 'ברום', Düsseldorf: 'דיסלדורף', Baku: 'באקו', Lisbon: 'ליסבון', 'Tel Aviv': 'תל אביב', Rotterdam: 'רוטרדם',
  Turin: 'טורינו', Liverpool: 'ליברפול', Basel: 'באזל', Burgas: 'בורגס',
  Lillehammer: 'לילהאמר', Hasselt: 'האסלט', Bucharest: 'בוקרשט', Limassol: 'לימסול', Minsk: 'מינסק', Yerevan: 'ירוואן', Marsa: 'מארסה', Sofia: 'סופיה', Valletta: 'ולטה', Tbilisi: 'טביליסי', Gliwice: 'גליביצה', Warsaw: 'ורשה', Nice: 'ניס', "Ta' Qali": 'טא-אלי', "Ta'Qali": 'טא-אלי', Bangkok: 'בנגקוק',
  Manchester: 'מנצ׳סטר', Geneva: 'ז׳נבה', Berlin: 'ברלין', Lucerne: 'לוצרן', Cologne: 'קלן', Montpellier: 'מונפלייה', 'Bodø': 'בודה', 'Reggio Emilia': 'רג׳ו אמיליה', Schwetzingen: 'שווצינגן', Gdynia: 'גדיניה', Lyon: 'ליון', 'Gdańsk': 'גדנסק', 'Plzeň': 'פלזן', Prague: 'פראג', Glasgow: 'גלזגו', Bratislava: 'ברטיסלבה', 'Karlovy Vary': 'קרלובי וארי', Sopot: 'סופוט', Sochi: 'סוצ׳י', 'Eskişehir': 'אסקישהיר', Kazan: 'קאזאן', 'Studio 21, Hilversum': 'אולפן 21, הילברסום', 'Various locations': 'מקומות שונים', Milan: 'מילאנו', 'Various locations (Europe Shine a Landmark)': 'אתרים ברחבי אירופה', 'Peace Palace, The Hague': 'ארמון השלום, האג', 'Seoul, South Korea': 'סיאול, דרום קוריאה', 'Hanoi, Vietnam': 'האנוי, וייטנאם', Macau: 'מקאו', 'Istanbul, Turkey': 'איסטנבול, טורקיה', 'Bali, Indonesia': 'באלי, אינדונזיה', 'Chengdu, China': 'צ׳נגדו, סין', 'Ashgabat, Turkmenistan': 'אשגבט, טורקמניסטן', 'Shibuya, Japan': 'שיבויה, יפן', 'New Delhi, India': 'ניו דלהי, הודו', 'Ulaanbaatar, Mongolia': 'אולן בטור, מונגוליה', 'Colombo, Sri Lanka': 'קולומבו, סרי לנקה',
};
const languages: Record<string, string> = {
  French: 'צרפתית', German: 'גרמנית', Italian: 'איטלקית', Dutch: 'הולנדית', Danish: 'דנית', English: 'אנגלית', Swedish: 'שוודית', Luxembourgish: 'לוקסמבורגית',
  Norwegian: 'נורווגית', Finnish: 'פינית', Spanish: 'ספרדית', 'Serbo-Croatian': 'סרבו-קרואטית', Portuguese: 'פורטוגזית', Slovene: 'סלובנית', Maltese: 'מלטית',
  Irish: 'אירית', Hebrew: 'עברית', Greek: 'יוונית', Turkish: 'טורקית', Arabic: 'ערבית', Icelandic: 'איסלנדית', Romansh: 'רומאנש', Neapolitan: 'נפוליטנית',
  'Antillean Creole': 'קריאולית אנטילית', Serbian: 'סרבית', Bosnian: 'בוסנית', Croatian: 'קרואטית', Corsican: 'קורסיקאית', Estonian: 'אסטונית',
  Hungarian: 'הונגרית', Romanian: 'רומנית', Slovak: 'סלובקית', Lithuanian: 'ליטאית', Polish: 'פולנית', Russian: 'רוסית', Macedonian: 'מקדונית',
  Latvian: 'לטבית', Ukrainian: 'אוקראינית', Bulgarian: 'בולגרית', Albanian: 'אלבנית', Armenian: 'ארמנית', Czech: 'צ׳כית', Catalan: 'קטלאנית',
  Montenegrin: 'מונטנגרית', Georgian: 'גאורגית', Azerbaijani: 'אזרית', Breton: 'ברטונית', Belarusian: 'בלארוסית', Romani: 'רומאני', Latin: 'לטינית',
  Samogitian: 'סמוגיטית', Swahili: 'סוואהילית', 'Crimean Tatar': 'טטרית קרימאית', 'Northern Sami': 'סאמית צפונית', Udmurt: 'אודמורטית', Võro: 'וורו',
  Imaginary: 'שפה מומצאת', Tahitian: 'טהיטית', 'English ("Franglais")': 'אנגלית (״פרנגלית״)', Surzhyk: 'סורז׳יק',
  'Lithuanian Sign Language': 'שפת הסימנים הליטאית', 'Northern Sámi': 'סאמית צפונית', Amharic: 'אמהרית', 'Sranan Tongo': 'סראנאן טונגו', Yankunytjatjara: 'יאנקוניטג׳רה',
  None: 'ללא מילים', Welsh: 'ויילשית', Kazakh: 'קזחית', Bengali: 'בנגלית', Dzongkha: 'דזונגקה', Khmer: 'קמרית', Lao: 'לאית', Malay: 'מלאית', Mongolian: 'מונגולית', Nepali: 'נפאלית', Filipino: 'פיליפינית', Tagalog: 'טאגאלוג', Korean: 'קוריאנית', Thai: 'תאית', Vietnamese: 'וייטנאמית', Japanese: 'יפנית', Chinese: 'סינית', Mandarin: 'מנדרינית',
};

export const t = {
  he: {
    dir: 'rtl', other: 'English', site: 'דוז פואה', tagline: 'כל האירוויזיונים, כל השירים, כל הנקודות',
    disclaimer: 'אתר מעריצים עצמאי, לא קשור לאיגוד השידור האירופי ולא מטעמו.',
    source: 'הנתונים עובדו מוויקיפדיה, ברישיון', sourcePage: 'מקור הנתונים לעמוד הזה',
    skip: 'דילוג לתוכן', nav: 'ניווט ראשי', years: 'שנים', latest: 'התחרות האחרונה', next: 'הבא בתור',
    winnerOf: 'הזוכה של', winner: 'זוכה', points: 'נקודות', full: 'לתוצאות המלאות', nextDate: 'הגמר',
    allTitle: 'שבעים תחרויות, לפי עשור', allText: 'כל משבצת היא שנה, והדגל הוא של המדינה שזכתה.',
    cancelled: 'בוטל', most: 'המדינות עם הכי הרבה זכיות', wins: 'זכיות', contest: 'אירוויזיון', kids: 'שופטים ילדים', expert: 'מומחים',
    final: 'גמר', semi1: 'חצי גמר 1', semi2: 'חצי גמר 2', semi: 'חצי גמר', qual: 'סבב מוקדם', results: 'תוצאות',
    place: 'מקום', country: 'מדינה', song: 'שיר', artist: 'אמן', order: 'סדר הופעה', jury: 'שופטים', tele: 'קהל', languages: 'שפה', qualified: 'עלה לגמר',
    host: 'מארחת', venue: 'אולם', presenters: 'מנחים', broadcaster: 'גוף השידור', date: 'תאריך הגמר', entries: 'שירים בתחרות',
    voting: 'מי נתן למי', votingText: 'בחרו מדינה כדי לראות ממי קיבלה נקודות ולמי נתנה.',
    choose: 'מדינה', received: 'ממי קיבלה', gave: 'למי נתנה', all: 'סך הכול', noneReceived: 'לא קיבלה נקודות', noneGave: 'לא הצביעה בשלב הזה',
    matrix: 'טבלת ההצבעה המלאה', matrixHint: 'שורה: מי קיבלה. עמודה: מי נתנה.', from: 'קיבלה / נתנה',
    noVotes: 'ההצבעה המלאה של 1956 מעולם לא פורסמה. ידוע רק מי זכה.',
    cancelledText: 'התחרות בוטלה בגלל מגפת הקורונה. אלה השירים שכבר נבחרו ולא הגיעו לבמה.',
    prev: 'השנה הקודמת', nextYear: 'השנה הבאה', row: 'שאר העולם', participants: 'השירים שנבחרו',
    notFound: 'העמוד לא נמצא', notFoundText: 'אולי הקישור השתנה. אפשר לבחור שנה מהעמוד הראשי.', home: 'לעמוד הראשי',
  },
  en: {
    dir: 'ltr', other: 'עברית', site: 'Douze Points', tagline: 'Every Eurovision, every song, every point',
    disclaimer: 'An independent fan site. Not affiliated with or endorsed by the European Broadcasting Union.',
    source: 'Data adapted from Wikipedia under', sourcePage: 'Data source for this page',
    skip: 'Skip to content', nav: 'Main navigation', years: 'Years', latest: 'Latest contest', next: 'Up next',
    winnerOf: 'Winner of', winner: 'Winner', points: 'points', full: 'See full results', nextDate: 'Final',
    allTitle: 'Seventy contests, by decade', allText: 'Each tile is a year, with the flag of the country that won it.',
    cancelled: 'Cancelled', most: 'Countries with the most wins', wins: 'wins', contest: 'Eurovision', kids: 'Kids jury', expert: 'Experts',
    final: 'Final', semi1: 'Semi-final 1', semi2: 'Semi-final 2', semi: 'Semi-final', qual: 'Qualifying round', results: 'Results',
    place: 'Place', country: 'Country', song: 'Song', artist: 'Artist', order: 'Running order', jury: 'Jury', tele: 'Public', languages: 'Language', qualified: 'Qualified',
    host: 'Host city', venue: 'Venue', presenters: 'Presenters', broadcaster: 'Broadcaster', date: 'Date of final', entries: 'Songs entered',
    voting: 'Who voted for whom', votingText: 'Pick a country to see who gave it points and where its own points went.',
    choose: 'Country', received: 'Received from', gave: 'Gave to', all: 'Total', noneReceived: 'Received no points', noneGave: 'Did not vote in this round',
    matrix: 'Full voting table', matrixHint: 'Rows received points, columns gave them.', from: 'Received / gave',
    noVotes: 'The full 1956 voting was never published. Only the winner is known.',
    cancelledText: 'The contest was cancelled because of the COVID-19 pandemic. These songs had already been chosen but never reached the stage.',
    prev: 'Previous year', nextYear: 'Next year', row: 'Rest of the World', participants: 'Songs selected',
    notFound: 'Page not found', notFoundText: 'The link may have changed. You can pick a year from the home page.', home: 'Go to the home page',
  },
} as const;

const seriesNames: Record<Series, [string, string]> = { main: ['אירוויזיון', 'Eurovision'], junior: ['אירוויזיון הילדים', 'Junior Eurovision'], asia: ['אירוויזיון אסיה', 'Eurovision Asia'] };
export const seriesName = (lang: Lang, s: Series) => seriesNames[s][lang === 'he' ? 0 : 1];
/** Voters that are not countries are stored as '@Name'. */
export const countryName = (lang: Lang, id: string): string => (id === '@Kids Jury' ? t[lang].kids : id[0] === '@' ? id.slice(1) : id === 'row' ? t[lang].row : countryById.get(id)?.[lang] ?? id);
export const cityName = (lang: Lang, c: string) => (lang === 'he' ? cities[c] ?? c : c);
export const languageName = (lang: Lang, l: string) => (lang === 'he' ? languages[l] ?? l : l);
/** Hebrew name for a Wikipedia title, or null when there is none. */
/** Joint and little-documented Israeli acts that have no Hebrew article of their own. */
const artistsHe: Record<string, string> = {
  'Izhar Cohen and the Alphabeta': 'יזהר כהן והאלפא ביתא', 'Moti Giladi and Sarai Tzuriel': 'מוטי גלעדי ושרי צוריאל', 'Datner and Kushnir': 'דטנר וקושניר',
  'Gili and Galit': 'גילי וגלית', 'Galit Bell': 'גלית בל', 'Noa and Mira Awad': 'נועה ומירה עווד',
};
export const artistName = (lang: Lang, e: { artist: string; artistWiki: string | null }) =>
  heName(lang, e.artistWiki) ?? (lang === 'he' ? artistsHe[e.artist] : undefined) ?? e.artist;
export const heName = (lang: Lang, wiki: string | null) => (lang === 'he' && wiki ? names[wiki] ?? null : null);
/** Israeli songs get their real Hebrew title on the Hebrew site; everything else keeps the title it competed under. */
export const songName = (lang: Lang, e: { song: string; songNative: string | null }) =>
  lang === 'he' && e.songNative && /[\u05d0-\u05ea]/.test(e.songNative) ? e.songNative : e.song;
export const formatDate = (lang: Lang, iso: string) =>
  new Intl.DateTimeFormat(lang === 'he' ? 'he-IL' : 'en-GB', { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(iso + 'T00:00:00Z'));
