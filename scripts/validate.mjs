// Cross-checks every contest: published total vs. sum of the votes, places vs. points, missing fields.
import { readFileSync, readdirSync, existsSync } from 'node:fs';
const errors = [], gaps = [];
let entries = 0, checked = 0, votes = 0;
const dirs = ['contests', 'junior', 'asia'].filter((d) => existsSync(`src/data/${d}`));
for (const [dir, f] of dirs.flatMap((d) => readdirSync(`src/data/${d}`).map((f) => [d, f]))) {
  const c = JSON.parse(readFileSync(`src/data/${dir}/${f}`, 'utf8'));
  const y = c.year, main = dir === 'contests';
  const tag = main ? '' : `${dir} `;
  entries += c.entries.length;
  for (const k of ['venue', 'city', 'host', 'broadcaster']) if (!c[k] && !c.cancelled) gaps.push(`${tag}${y}: no ${k}`);
  if (!c.presenters.length && !c.cancelled) gaps.push(`${tag}${y}: no presenters`);
  if (!c.dates.final && !c.cancelled) gaps.push(`${tag}${y}: no date`);
  if (!c.entries.length) errors.push(`${tag}${y}: no entries`);
  c.entries.forEach((e) => { if (!e.artist || !e.song || !e.languages.length) gaps.push(`${tag}${y} ${e.country}: incomplete entry`); });
  if (main && y === 1996 && !c.rounds.qual) errors.push('1996: missing qualifying round');
  const want = c.cancelled ? [] : !main ? ['final'] : y >= 2008 ? ['final', 'semi1', 'semi2'] : y >= 2004 ? ['final', 'semi1'] : ['final'];
  for (const k of want) if (!c.rounds[k]) errors.push(`${tag}${y}: missing ${k}`);
  for (const [k, r] of Object.entries(c.rounds)) {
    const hasVotes = Object.keys(r.votes).length > 0;
    if (!hasVotes) gaps.push(`${tag}${y} ${k}: no voting table`);
    if (y > 1956 && !r.results.some((x) => x.place === 1)) errors.push(`${tag}${y} ${k}: no winner`);
    for (const x of r.results) {
      const id = `${tag}${y} ${k} ${c.entries[x.entry].country}`;
      if (x.total != null && x.points != null && x.total !== x.points) errors.push(`${id}: result ${x.points} but voting table says ${x.total}`);
      if (hasVotes && x.points != null) {
        // Junior: everyone started on 12 points in 2005-15, and since 2017 the online vote is one worldwide total.
        let sum = dir === 'junior' && y >= 2005 && y <= 2015 ? 12 : 0;
        if (!r.votes.tele && x.tele != null) sum += x.tele;
        for (const [type, m] of Object.entries(r.votes)) {
          const s = Object.values(m).reduce((a, v) => a + (v[x.entry] ?? 0), 0);
          votes += Object.values(m).filter((v) => v[x.entry]).length;
          sum += s;
          if (type !== 'all' && x[type] != null && x[type] !== s) errors.push(`${id}: ${type} ${x[type]} but votes add to ${s}`);
        }
        checked++;
        if (sum !== x.points) errors.push(`${id}: points ${x.points} but votes add to ${sum}`);
      }
    }
    // Since 1975 every full set of points is 1-8, 10 and 12, i.e. 58.
    if (y >= 1975) for (const [type, m] of Object.entries(r.votes)) for (const [v, given] of Object.entries(m)) {
      const s = Object.values(given).reduce((a, b) => a + b, 0);
      if (s !== 58 && !(type === 'expert')) (s === 0 ? gaps : errors).push(`${tag}${y} ${k}: ${v} (${type}) gave ${s} points, expected 58`);
      if (r.results.some((x) => c.entries[x.entry].country === v && given[x.entry])) errors.push(`${tag}${y} ${k}: ${v} voted for itself`);
    }
    const ranked = r.results.filter((x) => x.place && x.points != null).sort((a, b) => a.place - b.place);
    for (let i = 1; i < ranked.length; i++) if (ranked[i].points > ranked[i - 1].points) errors.push(`${tag}${y} ${k}: place ${ranked[i].place} has more points than place ${ranked[i - 1].place}`);
  }
}
console.log(`${entries} entries, ${checked} totals checked, ${votes} votes\nERRORS ${errors.length}\n${errors.join('\n')}\nGAPS ${gaps.length}\n${gaps.join('\n')}`);
process.exitCode = errors.length ? 1 : 0;
