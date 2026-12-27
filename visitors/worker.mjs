// Only Cloudflare-provided city data is used. Never take a location from the client.
const site = 'https://wcsbsy111.github.io';
const cors = {
  'Access-Control-Allow-Origin': site,
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
  'Vary': 'Origin',
  'X-Content-Type-Options': 'nosniff',
  'Cache-Control': 'no-store'
};
const empty = (status = 204) => new Response(null, {status, headers: cors});
const bots = /bot\b|crawler|spider|headless|preview|lighthouse|curl\/|wget\/|inspectiontool|monitoring/i;
const round = n => Math.round(Number(n) * 10) / 10;

async function record(request, db) {
  const h = request.headers;
  if (h.get('Sec-GPC') === '1' || h.get('DNT') === '1' ||
      !h.get('User-Agent') || bots.test(h.get('User-Agent')) ||
      /prefetch/i.test(h.get('Sec-Purpose') || h.get('Purpose') || '')) return empty();
  const cf = request.cf || {};
  const {city,country,latitude,longitude,regionCode} = cf;
  if (!city?.trim() || city.length > 80 || !/^[A-Z]{2}$/.test(country) || country === 'XX' ||
      !String(latitude ?? '').trim() || !String(longitude ?? '').trim()) return empty();
  const lat = round(latitude), lon = round(longitude);
  if (!(Math.abs(lat) <= 90 && Math.abs(lon) <= 180)) return empty();
  await db.prepare(`INSERT INTO cities (country,region,city,lat,lon) VALUES (?,?,?,?,?)
    ON CONFLICT(country,region,city) DO UPDATE SET visits=visits+1`)
    .bind(country,regionCode || '',city.trim(),lat,lon).run();
  return empty();
}

async function readMap(db) {
  const {results} = await db.prepare(`SELECT city,country,lat,lon,visits FROM cities
    ORDER BY visits DESC,country,city,region LIMIT 800`).all();
  // Publish a size class, never visit totals, timestamps or individual requests.
  return Response.json(results.map(({city,country,lat,lon,visits}) => ({
    city,country,lat,lon,level: Math.min(7,Math.floor(Math.log2(visits)))
  })), {headers:{...cors,'Cache-Control':'public, max-age=45'}});
}

export default {
  async fetch(request,env,ctx) {
    const url = new URL(request.url);
    const origin = request.headers.get('Origin');
    if (origin && origin !== site) return empty(403);
    if (request.method === 'OPTIONS') return empty();
    try {
      if (url.pathname === '/visit' && request.method === 'POST') {
        if (origin !== site) return empty(403);
        return await record(request,env.DB);
      }
      if (url.pathname !== '/map' || request.method !== 'GET') return empty(404);
      const cache = globalThis.caches?.default;
      const key = url.origin + '/map';
      const hit = await cache?.match(key);
      if (hit) return hit;
      const response = await readMap(env.DB);
      if (cache) ctx.waitUntil(cache.put(key,response.clone()));
      return response;
    } catch {
      return empty(503);
    }
  }
};
