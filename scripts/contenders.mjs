// Acts still competing in the 2027 national finals: which article and table each country's list comes from.
import { tables } from './wiki.mjs';
const own = (c) => `${c} in the Eurovision Song Contest 2027`;
// country: [article, which table with Artist and Song columns; -1 is the last one]
export const sources = { ee: [own('Estonia'), 0], hr: [own('Croatia'), 0], lt: [own('Lithuania'), 0], lu: [own('Luxembourg'), 0], lv: [own('Latvia'), 0], md: [own('Moldova'), 0], pl: [own('Poland'), 0], pt: [own('Portugal'), 0], ua: [own('Ukraine'), -1], it: ['Sanremo Music Festival 2027', -1], se: ['Melodifestivalen 2027', 0], al: [own('Albania'), 0] };
export function contenders(id, html) {
  const list = tables(html).filter((t) => t.grid[0]?.some((c) => /Artist/.test(c.t)) && t.grid[0].some((c) => /Song/.test(c.t)));
  const g = list.at(sources[id][1])?.grid;
  if (!g) return [];
  const head = g[0].map((x) => x.t), a = head.findIndex((x) => /^Artist/.test(x)), s = head.findIndex((x) => /^Song$/.test(x));
  let rows = g.slice(1).filter((r) => r[a] && r[s] && r[a].t !== r[s].t && !/^Artist/.test(r[a].t));
  // Moldova's table lists every submission; the finalists are the shaded rows.
  if (id === 'md') rows = rows.filter((r) => /navajowhite/.test(r[a].bg + r[s].bg));
  const out = rows.map((r) => ({ artist: r[a].t.replace(/ \/ /g, ' '), song: /^(TB[AD]|—.*|)$/.test(r[s].t) ? null : r[s].t.replace(/^"([^"]*)"/, '$1'), ...(id === 'al' ? { place: +r[head.length - 1].t } : {}) }));
  return id === 'al' ? out.sort((x, y) => x.place - y.place) : out;
}
