// Freely licensed photos from Wikimedia Commons: the lead image of each artist's, venue's and city's Wikipedia article.
// Every photo keeps its author, licence and source page, which the site prints under the picture.
//   node scripts/images.mjs meta      find images and licences -> src/data/images.json
//   node scripts/images.mjs download  save the thumbnails       -> public/img
import { readFileSync, writeFileSync, readdirSync, existsSync, mkdirSync, statSync } from 'node:fs';
import { createHash } from 'node:crypto';
const mode = process.argv[2] ?? 'meta';
const UA = { 'User-Agent': 'fan-site-builder/0.1' };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const out = 'src/data/images.json', cache = 'scripts/state/images.json';
async function api(host, params) {
  for (let a = 1; ; a++) {
    const r = await fetch(`https://${host}/w/api.php`, { method: 'POST', headers: UA, body: new URLSearchParams({ format: 'json', formatversion: '2', maxlag: '5', ...params }) });
    const j = r.ok ? await r.json() : null;
    if (j && !j.error) return j;
    if (a === 6) throw new Error(`${host} ${r.status} ${JSON.stringify(j?.error)}`);
    await sleep((Number(r.headers.get('retry-after')) || 4 * a) * 1000);
  }
}
const strip = (h = '') => h.replace(/<style[\s\S]*?<\/style>/g, '').replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#0?39;/g, "'").replace(/&nbsp;|&#160;/g, ' ').replace(/\s+/g, ' ').trim();
if (mode === 'meta') {
  const got = existsSync(cache) ? JSON.parse(readFileSync(cache, 'utf8')) : { page: {}, file: {} };
  // image-extra.json: more articles to cover, hand-picked files, and lead images that turned out wrong.
  const extra = JSON.parse(readFileSync('src/data/image-extra.json', 'utf8'));
  const titles = new Set(extra.titles);
  const acts = JSON.parse(readFileSync('src/data/next.json', 'utf8')).entries.map((e) => e.wiki).filter(Boolean);
  for (const t of acts) { titles.add(t); if (!got.page[t]) delete got.page[t]; } // new acts may get a photo later
  for (const dir of ['contests', 'junior', 'asia']) for (const f of readdirSync(`src/data/${dir}`)) {
    const c = JSON.parse(readFileSync(`src/data/${dir}/${f}`, 'utf8'));
    if (c.venueWiki) titles.add(c.venueWiki);
    for (const e of c.entries) if (e.artistWiki) titles.add(e.artistWiki);
  }
  const todo = [...titles].filter((t) => !(t in got.page));
  for (let i = 0; i < todo.length; i += 50) {
    const b = todo.slice(i, i + 50);
    const q = (await api('en.wikipedia.org', { action: 'query', prop: 'pageimages', piprop: 'name', pilicense: 'free', pilimit: '50', redirects: '1', titles: b.join('|') })).query;
    const hop = Object.fromEntries([...(q.normalized ?? []), ...(q.redirects ?? [])].map((x) => [x.from, x]));
    const by = Object.fromEntries(q.pages.map((p) => [p.title, p.pageimage ?? null]));
    for (const t of b) {
      let x = t, frag = false;
      for (let n = 0; hop[x] && n < 4; n++) { if (hop[x].tofragment) frag = true; x = hop[x].to; }
      got.page[t] = frag ? null : by[x] ?? null; // a redirect into a section is about something else
    }
    writeFileSync(cache, JSON.stringify(got)); await sleep(500);
  }
  for (const [t, f] of Object.entries(extra.files)) got.page[t] = f.replace(/ /g, '_');
  const files = [...new Set([...titles].map((t) => got.page[t]).filter((f) => f && /\.(jpe?g|png|webp)$/i.test(f)))].filter((f) => !(f in got.file));
  for (let i = 0; i < files.length; i += 50) {
    const b = files.slice(i, i + 50);
    const q = (await api('commons.wikimedia.org', { action: 'query', prop: 'imageinfo', iiprop: 'url|size|extmetadata', iiurlwidth: '500', iiextmetadatafilter: 'Artist|LicenseShortName|LicenseUrl|Attribution|Restrictions', titles: b.map((f) => `File:${f}`).join('|') })).query;
    const norm = Object.fromEntries((q.normalized ?? []).map((x) => [x.from, x.to]));
    const by = Object.fromEntries(q.pages.map((p) => [p.title, p.imageinfo?.[0]]));
    for (const f of b) {
      const i2 = by[norm[`File:${f}`] ?? `File:${f}`], m = i2?.extmetadata;
      got.file[f] = i2 ? { thumb: i2.thumburl, w: i2.thumbwidth, h: i2.thumbheight, page: i2.descriptionurl, by: strip(m?.Attribution?.value || m?.Artist?.value), lic: m?.LicenseShortName?.value ?? '', licUrl: m?.LicenseUrl?.value ?? '' } : null;
    }
    writeFileSync(cache, JSON.stringify(got)); await sleep(500);
  }
  const res = {}, why = {};
  for (const t of [...titles].sort()) {
    const f = got.page[t], x = f && got.file[f];
    const no = extra.drop[t] ? 'dropped by hand' : !f ? 'no image' : !x ? 'not a Commons photo' : !/^(cc[ -]?(by|0)|cc0|public domain|pd|no restrictions)/i.test(x.lic) || /nc|nd/i.test(x.lic.replace(/public domain/i, '')) ? `licence ${x.lic}` : /^cc[ -]by/i.test(x.lic) && !x.by ? 'no author' : null;
    if (no) { why[no] = (why[no] ?? 0) + 1; continue; }
    const id = createHash('sha1').update(f).digest('hex').slice(0, 12) + (/\.png$/i.test(x.thumb.split('?')[0]) ? '.png' : '.jpg');
    res[t] = { src: id, w: x.w, h: x.h, by: extra.by[t] ?? x.by.replace(/[;,]? ?(Nationaal Archief, Den Haag, )?Rijksfotoarchief: .*?bestanddeelnummer [\d-]+$/, '').replace(/^$/, 'Nationaal Archief / Anefo').replace(/^[^ ]+\.(jpe?g|png) ?: ?/i, '').replace(/(Unknown author ?)+|^Unknown( Unknown)*$/, '').replace(/^No machine-readable author provided\. (.*?) assumed.*$/, '$1').replace(/^File:[^:]+: ?/, '').replace(/ ?\( talk \)/g, '').replace(/ ,/g, ',').trim(), lic: x.lic, licUrl: x.licUrl, page: x.page };
  }
  writeFileSync(out, JSON.stringify(res));
  console.log(titles.size, 'articles,', Object.keys(res).length, 'photos', why);
} else {
  mkdirSync('public/img', { recursive: true });
  const files = JSON.parse(readFileSync(cache, 'utf8')).file, meta = JSON.parse(readFileSync(out, 'utf8'));
  const pages = Object.fromEntries(Object.values(files).filter(Boolean).map((x) => [x.page, x.thumb]));
  // Most visible photos first: 2027 pages, then winners, then the newest contests.
  const rank = {};
  const mark = (t, r) => { const x = meta[t]?.src; if (x) rank[x] = Math.min(rank[x] ?? 1e6, r); };
  for (const t of JSON.parse(readFileSync('src/data/image-extra.json', 'utf8')).titles) mark(t, 0);
  for (const e of JSON.parse(readFileSync('src/data/next.json', 'utf8')).entries) if (e.wiki) mark(e.wiki, -1);
  for (const [dir, late] of [['contests', 0], ['asia', 300], ['junior', 300]]) for (const f of readdirSync(`src/data/${dir}`)) {
    const c = JSON.parse(readFileSync(`src/data/${dir}/${f}`, 'utf8')), win = new Set((c.rounds.final?.results ?? []).filter((r) => r.place === 1).map((r) => r.entry));
    mark(c.venueWiki, 200);
    c.entries.forEach((e, n) => mark(e.artistWiki, win.has(n) ? 1 : 2100 - c.year + late + (e.country === 'il' ? -90 : 0)));
  }
  const todo = [...new Map(Object.values(meta).map((m) => [m.src, pages[m.page]])).entries()].filter(([s]) => !existsSync(`public/img/${s}`)).sort((a, b) => (rank[b[0]] ?? 1e6) - (rank[a[0]] ?? 1e6)); // popped from the end
  // The scheduled run passes --limit: a few photos a day, and it stops when the server asks for a long wait.
  const limit = Number(process.argv[process.argv.indexOf('--limit') + 1]) || Infinity, daily = limit < Infinity;
  let ok = 0, bad = [];
  await Promise.all([1].map(async () => { // one at a time: Commons asks heavy users to slow down
    for (let x; ok < limit && (x = todo.pop()); ) {
      const [s, u] = x;
      for (let a = 1; a <= 6; a++) {
        const r = await fetch(u, { headers: UA, signal: AbortSignal.timeout(20000) }).catch(() => ({ ok: false, status: 0, headers: new Headers() }));
        if (r.ok && /^image\/(jpeg|png|webp)/.test(r.headers.get('content-type') ?? '')) { writeFileSync(`public/img/${s}`, Buffer.from(await r.arrayBuffer())); ok++; break; }
        if (a === 6 || r.status === 404) { bad.push([s, r.status]); break; }
        const wait = Number(r.headers.get('retry-after')) || 3 * a;
        if (daily && wait > 60) { todo.length = 0; break; }
        if (wait > 60) console.log('asked to wait', wait, 's');
        await sleep(wait * 1000); // always wait as long as the server asks
      }
      await sleep(700);
    }
  }));
  const all = readdirSync('public/img');
  console.log('saved', ok, 'failed', bad.length, bad.slice(0, 5), 'total', all.length, Math.round(all.reduce((n, f) => n + statSync(`public/img/${f}`).size, 0) / 1e6), 'MB');
}
