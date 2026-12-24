# Douze Points / דוז פואה

Bilingual (English at `/`, Hebrew at `/he/`) Eurovision fan site. Static Astro site; all data lives in `src/data`.

- `npm run dev`: local site at http://localhost:4321
- `npm run build`: output in `dist/`

## Data
Adapted from English and Hebrew Wikipedia (CC BY-SA 4.0). Do not import eurovisionworld.com data or datasets scraped from it.

1. `npm run data:fetch`: cache the contest pages in `.cache/` (rate-limited by Wikipedia, takes minutes; `-- --force 2026` refreshes one year)
2. `npm run data:build`: parse them into `src/data/contests/`
3. `npm run data:names`: Hebrew names from Wikipedia language links
4. `npm run data:validate`: checks totals against the votes; must report 0 errors

## Content
- `src/data/stories.json`: original Hebrew and English text for each year. Write it in our own words, never copied.
- `src/lib/stats.ts`: every record and total is calculated here from the contest data.
- Wikipedia's current pages change; after refreshing data, run `data:validate` before publishing.

## כל משפחת האירוויזיון

- `src/data/contests`, `junior`, `asia`: תחרויות מלאות. שלושתן עוברות דרך `YearPage` ו-`SongPage` שבתיקייה `src/views`.
- `src/data/family.json`, `national.json`, `news.json`: טקסטים שלנו, בעברית ובאנגלית. חדשות מוסיפים ביד בראש `news.json`.
- `npm run data:odds`: צילום מצב חדש של שוק התחזיות. `npm run data:videos`: סרטונים מ-Wikidata, אחרי בדיקה שאפשר להטמיע אותם.
- לרענון התחרויות האחיות: `node scripts/fetch-extra.mjs --force` ואז `npm run data:build`.
- `src/data/upcoming.json`: התחרויות של 2027 (`/upcoming/`, `/junior/2027/`, `/asia/2027/`, `/contests/young-musicians/2027/`). הטקסטים מתעדכנים ביד, ואז מעדכנים גם את `asOf`. רשימות המשתתפות מתעדכנות לבד. עמודי המדינות תחת `/2027/` נבנים מ-`next.json`.

## תמונות

- `node scripts/images.mjs meta` מוצא תמונות ברישיון חופשי בוויקישיתוף, `node scripts/images.mjs download` שומר אותן ב-`public/img`. השרת מגביל קצב, והסקריפט ממתין כמה שהוא מבקש.
- כל תמונה מוצגת עם צלם, רישיון וקישור למקור (`src/components/Photo.astro`). זה תנאי של הרישיונות, אז אין להסיר את הקרדיט.
- `src/data/image-extra.json`: ערכים נוספים, קבצים שנבחרו ביד ותמונות שנפסלו.

## 2027

- `src/data/burgas.json`: הטקסטים של עמוד 2027 הראשי. `src/data/road.json`: איך כל מדינה בוחרת. `src/data/contenders.json`: המתמודדים בתחרויות המקומיות (מתעדכן לבד).

## עדכון אוטומטי ופרסום

`.github/workflows/site.yml` רץ פעמיים ביום ב-GitHub Actions, וגם בכל דחיפה ל-`main` או בלחיצה על Run workflow.

- `npm run update` (`scripts/update.mjs`) מרענן: משתתפות, נציגים, שירים ותאריכים של 2027, המתמודדים ב-12 תחרויות מקומיות, הילדים, המוזיקאים הצעירים וסיכויי הזכייה. נציג או שיר חדש מקבל גם ידיעה בחדשות. `-- --dry` מראה בלי לשמור.
- מוויקיפדיה נלקחת רק גרסה שהחזיקה מעמד שלוש שעות, כדי שהשחתות לא יגיעו לאתר. מקור שנכשל או נראה חשוד נשאר עם הנתונים הקודמים, ומופיעה אזהרה ביומן הריצה.
- תמונות: עד 60 חדשות בכל ריצה. לא נבדקות בעין; תמונה שגויה מוסיפים ל-`drop` ב-`image-extra.json`.
- לפני כל פרסום רצים `validate`, `astro check`, בנייה ו-`scripts/check-links.mjs`. אם משהו נכשל, האתר החי לא משתנה.
- לא אוטומטי: תוצאות ונקודות של 2027 אחרי התחרות, חדשות אחרות, והטקסטים הכתובים.

### בדיקת חדשות תכופה

`.github/workflows/watch.yml` מריץ את `scripts/watch.mjs` כל 5 דקות (המינימום ש-GitHub מאפשר, ולפעמים הוא מאחר). הוא קורא את הזנת ה-RSS של Eurovisionworld ואת רשימת הידיעות של eurovision.com, ושומר רק כותרת, תאריך וקישור ב-`headlines.json`. אין להעתיק משם טקסט, תמונות או נתונים. שלושה עמודים ב-Eurovisionworld נבדקים רק כדי לזהות שינוי. כשיש חדש, מופעל `site.yml`. עמוד פתוח בודק אם יש כותרות חדשות כל דקה.

### כתבות

כל ידיעה ב-`src/data/news.json` היא גם עמוד כתבה ב-`/news/<id>/`. שדות: `id`, `date`, `cat` (main / national / junior / asia), `t` כותרת, `b` כותרת משנה, `body` פסקאות, `src` ו-`more` מקורות, `wiki` ו-`cap` תמונה וכיתוב. `breaking: true` מציג אותה כמבזק אדום במשך 48 שעות. `flag: true` מציג דגל במקום תמונה של נציג אחר מאותה מדינה.

### עמודים אינטראקטיביים

`/my-points/` (הניקוד שלי) ו-`/compare/` (מדינה מול מדינה) פועלים בדפדפן בלבד. הבחירות נשמרות במכשיר של הגולש ובקישור, ולא נשלחות לשום מקום. `rss.xml` ו-`sitemap.xml` נוצרים לבד בכל בנייה.
