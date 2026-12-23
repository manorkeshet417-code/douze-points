// Snapshot of a public prediction market on the next winner. Run again whenever a fresh snapshot is wanted.
import { readFileSync, writeFileSync } from 'node:fs';
const countries = JSON.parse(readFileSync('src/data/countries.json', 'utf8'));
const r = await fetch('https://gamma-api.polymarket.com/events?slug=eurovision-winner-2027', { signal: AbortSignal.timeout(20000) });
if (!r.ok) throw new Error(`HTTP ${r.status}`);
const [ev] = await r.json();
if (!ev) throw new Error('market not found');
const rows = [], skipped = [];
for (const m of ev.markets) {
  if (m.closed || !m.active || !m.outcomePrices) continue;
  const name = m.groupItemTitle ?? '';
  const c = countries.find((x) => x.en.toLowerCase() === name.toLowerCase() || (name === 'Czech Republic' && x.id === 'cz') || (name === 'UK' && x.id === 'gb'));
  const price = Number(JSON.parse(m.outcomePrices)[0]);
  if (!c) { skipped.push(`${name} ${price}`); continue; }
  rows.push({ country: c.id, price, bid: m.bestBid ?? null, ask: m.bestAsk ?? null, volume: Math.round(Number(m.volume ?? 0)) });
}
if (rows.length < 10) throw new Error(`only ${rows.length} countries in the market`);
rows.sort((a, b) => b.price - a.price);
const at = new Date().toISOString();
writeFileSync('src/data/odds.json', JSON.stringify({ at, volume: Math.round(ev.volume), rows }));
console.log(at, rows.length, 'countries, sum', rows.reduce((a, b) => a + b.price, 0).toFixed(3), JSON.stringify(rows.slice(0, 12)), 'not countries:', skipped.length, skipped.slice(0, 4));
