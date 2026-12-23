import type { Lang } from './i18n';

// How the points worked, in our own words, by first year of each system.
const systems: [number, string, string][] = [
  [1956, 'שני שופטים מכל מדינה דירגו כל שיר מ-1 עד 10, בחשאי.', 'Two jurors from each country secretly scored every song from 1 to 10.'],
  [1957, 'בכל מדינה ישבו עשרה שופטים, וכל אחד נתן קול אחד לשיר שאהב.', 'Each country had ten jurors, and each gave one vote to a favourite song.'],
  [1962, 'כל מדינה נתנה 3, 2 ו-1 נקודות לשלושת השירים שאהבה.', 'Each country gave 3, 2 and 1 points to its three favourite songs.'],
  [1963, 'כל מדינה נתנה 5 עד 1 נקודות לחמשת השירים שאהבה.', 'Each country gave 5 down to 1 points to its five favourite songs.'],
  [1964, 'כל מדינה נתנה 5, 3 ו-1 נקודות. אם השופטים הסכימו ביניהם, אפשר היה לאחד את הנקודות.', 'Each country gave 5, 3 and 1 points, which could be combined when its jurors agreed.'],
  [1967, 'חזרה לעשרה שופטים בכל מדינה, קול אחד לכל שופט.', 'Back to ten jurors per country with one vote each.'],
  [1971, 'שני שופטים מכל מדינה נתנו לכל שיר ציון מ-1 עד 5, כך שכל שיר קיבל נקודות.', 'Two jurors per country scored every song from 1 to 5, so every song received points.'],
  [1974, 'שוב עשרה שופטים בכל מדינה, קול אחד לכל שופט.', 'Ten jurors per country with one vote each, once again.'],
  [1975, 'כל מדינה נתנה 12, 10 ו-8 עד 1 נקודות לעשרת השירים שאהבה.', 'Each country gave 12, 10 and 8 down to 1 points to its ten favourite songs.'],
  [2016, 'כל מדינה נתנה שתי סדרות של 12, 10 ו-8 עד 1: אחת מהשופטים ואחת מהקהל.', 'Each country gave two sets of 12, 10 and 8 down to 1: one from its jury, one from its public.'],
  [2023, 'בחצאי הגמר הכריע הקהל. בגמר נתנה כל מדינה סדרת נקודות מהשופטים וסדרה מהקהל. צופים משאר העולם הצביעו ברשת ונספרו כמו מדינה אחת.', 'The public decided the semi-finals. In the final each country gave one set from its jury and one from its public. Viewers elsewhere voted online and counted as one country.'],
  [2026, 'השופטים חזרו לחצאי הגמר, וכל מדינה נתנה בכל ערב סדרה מהשופטים וסדרה מהקהל. צופים משאר העולם נספרו כמו מדינה אחת.', 'Juries returned to the semi-finals, with a jury set and a public set from each country in every show. Viewers elsewhere counted as one country.'],
];
export const systemsList = (lang: Lang) => systems.map(([y, he, en]) => [y, lang === 'he' ? he : en] as const);
export const votingText = (lang: Lang, y: number) => {
  const s = systems.filter(([from]) => from <= y).at(-1)!;
  return lang === 'he' ? s[1] : s[2];
};

export const u = {
  he: {
    onlineNote: 'הטבלה מציגה את השופטים בלבד, כי נקודות הקהל ניתנו כסכום אחד מצופים בכל העולם.', playVideo: 'ניגון הסרטון', videoFrom: 'מהערוץ', videoNote: 'הניגון טוען את הסרטון מ-YouTube.',
    countries: 'מדינות', stats: 'שיאים', search: 'חיפוש', story: 'הסיפור של השנה', details: 'פרטי ההפקה', director: 'במאי', producer: 'מפיק אחראי', music: 'מנצח ראשי', supervisor: 'מפקח מטעם האיגוד',
    debut: 'הופיעו לראשונה', returning: 'חזרו', absent: 'לא חזרו מהשנה הקודמת', system: 'איך הצביעו', numbers: 'השנה במספרים',
    margin: 'הפרש בין הראשון לשני', zero: 'סיימו עם אפס', none: 'אף אחת', langs: 'שפות על הבמה', top12: 'הכי הרבה 12', gap: 'המחלוקת הגדולה בין השופטים לקהל', gapText: 'מקום {j} אצל השופטים, {t} אצל הקהל',
    twelves: 'לאן הלכו ה-12', twelvesText: 'המדינות שנתנו לכל שיר את הניקוד הגבוה ביותר.', to: 'קיבלה', from: 'מ:', credits: 'כל השירים והיוצרים', creditsText: 'מי כתב, מי הלחין ובאיזו שפה. לחיצה על שיר מובילה לעמוד שלו.',
    writers: 'כותבים ומלחינים', conductor: 'מנצח', people: 'דוברים ושדרנים', peopleText: 'מי מסר את הניקוד ומי שידר לצופים בבית.', spokesperson: 'מסרו את הניקוד', commentator: 'שידרו', awards: 'פרסי מרסל בזנסון',
    award: { 'Artistic Award': 'פרס האמנות', 'Composer Award': 'פרס המלחינים', 'Composers Award': 'פרס המלחינים', 'Press Award': 'פרס העיתונות', 'Media Award': 'פרס התקשורת', 'Poplight Fan Award': 'פרס המעריצים' } as Record<string, string>,
    jump: 'בעמוד הזה', original: 'השם המקורי', language: 'שפה', represented: 'מדינה', result: 'תוצאה', noFinal: 'לא עלה לגמר', notHeld: 'התחרות בוטלה', outQual: 'לא עבר את הסבב המוקדם', placeN: 'מקום {n}', ofN: 'מתוך {n}',
    votes: 'מי נתן נקודות לשיר', votesNone: 'השיר לא קיבל נקודות בשלב הזה.', moreArtist: 'עוד הופעות של האמן בתחרות', moreWriters: 'עוד שירים של אותם יוצרים', around: 'לפני ואחרי', listen: 'חיפוש השיר ב-YouTube', wiki: 'הערך בוויקיפדיה', allFrom: 'כל השירים של', facts: 'פרטי השיר',
    share: 'נתח מהניקוד האפשרי', countriesText: 'כל המדינות שהשתתפו אי פעם, עם זכיות, הופעות והמקום הטוב ביותר. לחיצה על כותרת ממיינת את הטבלה.', appearances: 'הופעות', finals: 'גמרים', best: 'המקום הטוב ביותר', first: 'הופעה ראשונה', latest: 'הופעה אחרונה',
    top5: 'פעמים בחמישייה הראשונה', lastN: 'מקום אחרון', nulN: 'אפס נקודות', totalPts: 'נקודות בגמרים', hosted: 'אירחה', never: 'עוד לא', history: 'כל ההופעות', chart: 'המקום בגמר לאורך השנים', chartText: 'כל נקודה היא גמר. ככל שהיא גבוהה יותר, המקום טוב יותר. שנים בלי נקודה: לא השתתפה או לא עלתה לגמר.',
    friends: 'חברות להצבעה', friendsText: 'סך הנקודות בגמרים מאז 1975, שופטים וקהל יחד.', gaveMost: 'למי נתנה הכי הרבה', gotMost: 'ממי קיבלה הכי הרבה',
    statsTitle: 'שיאי האירוויזיון', statsText: 'כל השיאים מחושבים מתוך הנתונים שבאתר, מ-1956 ועד התחרות האחרונה.', recWins: 'הכי הרבה זכיות', recPoints: 'הניקוד הגבוה ביותר בגמר', recPointsNote: 'מ-2016 מחולקות כפול נקודות, ולכן השיאים החדשים גבוהים יותר.', recShare: 'הזוכים המשכנעים ביותר', recShareNote: 'אחוז מהניקוד המרבי שאפשר היה לקבל, משווה בין תקופות. מ-1975.',
    recClose: 'ההכרעות הצמודות ביותר', recCloseNote: 'ההפרש בנקודות בין המקום הראשון לשני.', tie: 'שוויון', recNul: 'אפס נקודות בגמר', recNulNote: 'מ-1975, כשהונהגה שיטת ה-12.', recOrder: 'המיקום המנצח', recOrderNote: 'כמה זוכים הופיעו בכל מקום בסדר ההופעות.', recLang: 'שפות זוכות', recLangNote: 'שיר בכמה שפות נספר בכל אחת מהן.', recWriters: 'היוצרים עם הכי הרבה זכיות', recMost: 'האמנים עם הכי הרבה הופעות', recPairs: 'הזוגות הנדיבים ביותר', recPairsNote: 'ממוצע הנקודות שמדינה נתנה לאחרת בגמרים מאז 1975, לפחות עשר פעמים.', recGap: 'השופטים נגד הקהל', recGapNote: 'ההבדלים הגדולים ביותר בנקודות בגמר, מאז 2016.', recWait: 'ההמתנה הארוכה לזכייה ראשונה', recWaitNote: 'שנים מההופעה הראשונה ועד הזכייה הראשונה.', years: 'שנים', without: 'עוד מחכות לזכייה ראשונה', avg: 'ממוצע', times: 'פעמים', songs: 'שירים', wins: 'זכיות',
    searchText: 'שם של שיר, אמן, מדינה או שנה, בעברית או בלועזית.', searchLabel: 'מה לחפש?', found: '{n} תוצאות', foundOne: 'תוצאה אחת', nothing: 'לא נמצאו תוצאות. כדאי לנסות מילה קצרה יותר או איות אחר.', firstN: 'מוצגות {n} הראשונות', examples: 'למשל', explore: 'מה יש באתר', exSongs: 'שירים, לכל אחד עמוד עם יוצרים, תוצאות וכל ההצבעות', exCountries: 'מדינות, עם כל ההופעות, המקומות וחברות ההצבעה', exStats: 'זכיות, הכרעות צמודות, אפסים ומחלוקות', exVotes: 'נקודות בודדות שנתנה מדינה למדינה',
  },
  en: {
    onlineNote: 'The table covers the juries only, because the online vote was one worldwide total.', playVideo: 'Play video', videoFrom: 'From the channel', videoNote: 'Playing loads the video from YouTube.',
    countries: 'Countries', stats: 'Records', search: 'Search', story: 'The story of the year', details: 'Production', director: 'Director', producer: 'Executive producer', music: 'Musical director', supervisor: 'EBU supervisor',
    debut: 'First appearance', returning: 'Returned', absent: 'Did not return from the year before', system: 'How the voting worked', numbers: 'The year in numbers',
    margin: 'Gap between first and second', zero: 'Finished on zero', none: 'Nobody', langs: 'Languages on stage', top12: 'Most 12s', gap: 'Biggest jury and public split', gapText: 'Ranked {j} by the juries, {t} by the public',
    twelves: 'Where the 12s went', twelvesText: 'The countries that gave each song their top score.', to: 'Received by', from: 'From:', credits: 'Every song and its writers', creditsText: 'Who wrote it and in which language. Select a song to open its page.',
    writers: 'Songwriters', conductor: 'Conductor', people: 'Spokespersons and commentators', peopleText: 'Who announced the points and who talked viewers through the show.', spokesperson: 'Announced the points', commentator: 'Commentary', awards: 'Marcel Bezençon Awards',
    award: {} as Record<string, string>,
    jump: 'On this page', original: 'Original title', language: 'Language', represented: 'Country', result: 'Result', noFinal: 'Did not reach the final', notHeld: 'Contest cancelled', outQual: 'Out in the qualifying round', placeN: 'Place {n}', ofN: 'of {n}',
    votes: 'Who gave this song points', votesNone: 'The song received no points in this round.', moreArtist: 'Other appearances by this act', moreWriters: 'More songs by the same writers', around: 'Before and after', listen: 'Find the song on YouTube', wiki: 'Wikipedia article', allFrom: 'All songs from', facts: 'About the song',
    share: 'Share of the possible points', countriesText: 'Every country that has ever taken part, with wins, appearances and best placing. Select a heading to sort the table.', appearances: 'Appearances', finals: 'Finals', best: 'Best place', first: 'First appearance', latest: 'Latest appearance',
    top5: 'Top five finishes', lastN: 'Last places', nulN: 'Zero points', totalPts: 'Points in finals', hosted: 'Hosted', never: 'Not yet', history: 'Every appearance', chart: 'Placing in the final over the years', chartText: 'Each dot is a final, and higher is better. No dot means the country was absent or missed the final.',
    friends: 'Voting friends', friendsText: 'Total points in finals since 1975, jury and public combined.', gaveMost: 'Gave most to', gotMost: 'Received most from',
    statsTitle: 'Eurovision records', statsText: 'Every record is calculated from the data on this site, from 1956 to the latest contest.', recWins: 'Most wins', recPoints: 'Highest scores in a final', recPointsNote: 'Twice as many points have been handed out since 2016, so newer scores are higher.', recShare: 'Most convincing winners', recShareNote: 'Share of the maximum possible score, which compares different eras fairly. From 1975.',
    recClose: 'Closest finishes', recCloseNote: 'Points between first and second place.', tie: 'Tie', recNul: 'Zero points in a final', recNulNote: 'Since 1975, when the 12-point system began.', recOrder: 'The winning slot', recOrderNote: 'How many winners performed in each position.', recLang: 'Winning languages', recLangNote: 'A song in several languages counts for each of them.', recWriters: 'Songwriters with most wins', recMost: 'Acts with most appearances', recPairs: 'Most generous pairs', recPairsNote: 'Average points one country gave another in finals since 1975, at least ten times.', recGap: 'Jury against public', recGapNote: 'Largest differences in points in a final since 2016.', recWait: 'Longest wait for a first win', recWaitNote: 'Years from first appearance to first win.', years: 'years', without: 'Still waiting for a first win', avg: 'average', times: 'times', songs: 'songs', wins: 'Wins',
    searchText: 'A song, act, country or year.', searchLabel: 'What are you looking for?', found: '{n} results', foundOne: '1 result', nothing: 'No results. Try a shorter word or another spelling.', firstN: 'showing the first {n}', examples: 'For example', explore: 'What you can find here', exSongs: 'songs, each with its writers, results and every vote', exCountries: 'countries, with every appearance, placing and voting friend', exStats: 'Wins, close finishes, zeros and disagreements', exVotes: 'individual votes from one country to another',
  },
} as const;
export const fill = (s: string, v: Record<string, string | number>) => s.replace(/\{(\w+)\}/g, (_, k) => String(v[k]));
