// Bilingual country list + flags. id = ISO code (lowercase); yu / cs are historical.
import { writeFileSync, copyFileSync, mkdirSync } from 'node:fs';
const rows = `al|Albania|אלבניה
ad|Andorra|אנדורה
am|Armenia|ארמניה
au|Australia|אוסטרליה
at|Austria|אוסטריה
az|Azerbaijan|אזרבייג'ן
by|Belarus|בלארוס
be|Belgium|בלגיה
ba|Bosnia and Herzegovina|בוסניה והרצגובינה
bg|Bulgaria|בולגריה
hr|Croatia|קרואטיה
cy|Cyprus|קפריסין
cz|Czechia|צ'כיה
dk|Denmark|דנמרק
ee|Estonia|אסטוניה
fi|Finland|פינלנד
fr|France|צרפת
ge|Georgia|גאורגיה
de|Germany|גרמניה
gr|Greece|יוון
hu|Hungary|הונגריה
is|Iceland|איסלנד
ie|Ireland|אירלנד
il|Israel|ישראל
it|Italy|איטליה
lv|Latvia|לטביה
lt|Lithuania|ליטא
lu|Luxembourg|לוקסמבורג
mt|Malta|מלטה
md|Moldova|מולדובה
mc|Monaco|מונקו
me|Montenegro|מונטנגרו
ma|Morocco|מרוקו
nl|Netherlands|הולנד
mk|North Macedonia|צפון מקדוניה
no|Norway|נורווגיה
pl|Poland|פולין
pt|Portugal|פורטוגל
ro|Romania|רומניה
ru|Russia|רוסיה
sm|San Marino|סן מרינו
rs|Serbia|סרביה
cs|Serbia and Montenegro|סרביה ומונטנגרו
sk|Slovakia|סלובקיה
si|Slovenia|סלובניה
es|Spain|ספרד
se|Sweden|שוודיה
ch|Switzerland|שווייץ
tr|Turkey|טורקיה
ua|Ukraine|אוקראינה
gb|United Kingdom|בריטניה
yu|Yugoslavia|יוגוסלביה
ca|Canada|קנדה
kz|Kazakhstan|קזחסטן
gb-wls|Wales|ויילס
bd|Bangladesh|בנגלדש
bt|Bhutan|בהוטן
kh|Cambodia|קמבודיה
la|Laos|לאוס
my|Malaysia|מלזיה
mn|Mongolia|מונגוליה
np|Nepal|נפאל
ph|Philippines|הפיליפינים
kr|South Korea|דרום קוריאה
th|Thailand|תאילנד
vn|Vietnam|וייטנאם`.split('\n').map((l) => l.split('|'));
const slug = (s) => s.toLowerCase().replace(/ /g, '-');
writeFileSync('src/data/countries.json', JSON.stringify(rows.map(([id, en, he]) => ({ id, slug: slug(en), en, he })), null, 1));
mkdirSync('public/flags', { recursive: true });
for (const [id] of rows) if (!['yu', 'cs'].includes(id)) copyFileSync(`node_modules/flag-icons/flags/4x3/${id}.svg`, `public/flags/${id}.svg`);
const tri = (extra) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 480"><path fill="#003893" d="M0 0h640v160H0z"/><path fill="#fff" d="M0 160h640v160H0z"/><path fill="#de0000" d="M0 320h640v160H0z"/>${extra}</svg>`;
const star = (r) => Array.from({ length: 10 }, (_, i) => { const a = (i * Math.PI) / 5 - Math.PI / 2, q = i % 2 ? r * 0.382 : r; return `${(320 + q * Math.cos(a)).toFixed(1)},${(250 + q * Math.sin(a)).toFixed(1)}`; }).join(' ');
writeFileSync('public/flags/cs.svg', tri(''));
writeFileSync('public/flags/yu.svg', tri(`<polygon points="${star(165)}" fill="#fcd116"/><polygon points="${star(140)}" fill="#de0000"/>`));
console.log(rows.length, 'countries');
