import data from '../data/headlines.json';
/** The latest headlines, read once a minute by open pages. */
export const GET = () => new Response(JSON.stringify(data.items), { headers: { 'Content-Type': 'application/json' } });
