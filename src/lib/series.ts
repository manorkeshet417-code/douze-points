// Texts for the smaller contests, written from the data itself so they can never disagree with it.
import { inSeries, winners, type Contest } from './data';
import { margin } from './stats';
import { artistName, songName, countryName, cityName, seriesName, type Lang } from './i18n';

const names = (lang: Lang, ids: string[]) => new Intl.ListFormat(lang, { type: 'conjunction' }).format(ids.map((i) => countryName(lang, i)));

export const autoStory = (lang: Lang, c: Contest) => {
  const he = lang === 'he';
  const w = winners(c)[0], gap = margin(c), n = c.rounds.final!.results.length;
  const country = countryName(lang, w.e.country), city = cityName(lang, c.city ?? ''), all = inSeries[c.series];
  const past = all.filter((x) => x.year <= c.year && winners(x).some((r) => r.e.country === w.e.country)).length;
  const second = c.rounds.final!.results.filter((r) => r.place === 2).map((r) => c.entries[r.entry].country);
  const out: string[] = [];
  out.push(he ? `${n} מדינות התחרו ב${city}, ו${country} ${w.e.country === 'ph' ? 'ניצחו' : 'ניצחה'} עם "${songName(lang, w.e)}" של ${artistName(lang, w.e)}.` : `${n} countries competed in ${city}, and ${country} won with "${songName(lang, w.e)}" by ${artistName(lang, w.e)}.`);
  if (gap != null && second.length) out.push(gap === 0
    ? (he ? `הניקוד בצמרת היה שווה, ו${names(lang, second)} סיימה שנייה.` : `The top score was tied, with ${names(lang, second)} placed second.`)
    : (he ? `ההפרש מהמקום השני, ${names(lang, second)}, היה ${gap === 1 ? 'נקודה אחת' : `${gap} נקודות`}.` : `The gap to ${names(lang, second)} in second place was ${gap} ${gap === 1 ? 'point' : 'points'}.`));
  if (all[0] === c) out.push(he ? `זו הייתה המהדורה הראשונה של ${seriesName(lang, c.series)}.` : `It was the first ${seriesName(lang, c.series)}.`);
  else {
    out.push(past === 1 ? (he ? `זו הייתה הזכייה הראשונה של ${country} בתחרות.` : `It was the country's first win in the contest.`) : (he ? `זו הייתה זכייה מספר ${past} של ${country} בתחרות.` : `It was win number ${past} for the country.`));
    if (c.debut.length) out.push(he ? `הופיעו לראשונה: ${names(lang, c.debut)}.` : `First appearances: ${names(lang, c.debut)}.`);
  }
  return out.join(' ');
};

export const seriesVoting = (lang: Lang, c: Contest) => {
  const he = lang === 'he', y = c.year;
  if (c.series === 'asia') return he ? 'כל מדינה נתנה שתי סדרות של 12, 10 ו-8 עד 1: אחת מהשופטים ואחת מהצופים ברשת. צופים ממדינות שלא השתתפו נספרו יחד כסדרה אחת.' : 'Each country gave two sets of 12, 10 and 8 down to 1: one from its jury, one from its online viewers. Viewers elsewhere counted together as one more set.';
  const start = y >= 2005 && y <= 2015 ? (he ? ' כל שיר התחיל את הערב עם 12 נקודות, כדי שאף ילד לא יסיים עם אפס.' : ' Every song began the night on 12 points so that no child could finish on zero.') : '';
  const kids = y >= 2012 && y <= 2015 ? (he ? ' חבר שופטים של ילדים נתן סדרת נקודות נוספת.' : ' A jury of children gave one more set of points.') : '';
  if (y <= 2015) return (he ? 'כל מדינה נתנה 12, 10 ו-8 עד 1 נקודות לעשרת השירים שאהבה.' : 'Each country gave 12, 10 and 8 down to 1 points to its ten favourite songs.') + kids + start;
  if (y === 2016) return he ? 'השנה היחידה בלי הצבעת קהל: בכל מדינה הצביעו שופטים מבוגרים ושופטים ילדים, ונוספו להם שלושה מומחים.' : 'The only year without a public vote: each country had an adult jury and a kids jury, joined by three expert jurors.';
  return he ? 'חצי מהנקודות הגיעו משופטים בכל מדינה, וחצי מהצבעה ברשת שפתוחה לכל העולם ומחולקת לפי שיעור הקולות.' : 'Half the points came from national juries and half from a worldwide online vote, shared out in proportion to the votes cast.';
};
