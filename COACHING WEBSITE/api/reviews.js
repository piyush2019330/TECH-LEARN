// GET /api/reviews  (public) - approved reviews only
const L = require('./_lib');
const db = require('./_db');

module.exports = L.wrap(async (req, res) => {
  if (req.method !== 'GET') return L.send(res, 405, { error: 'Method not allowed' });
  const rows = await db.select('reviews', { eq: { approved: true }, order: 'created_at', limit: 20 });
  res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=30, must-revalidate'); // browsers always revalidate, the Vercel CDN keeps it for 30s
  res.statusCode = 200;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify({ reviews: rows.map(r => ({ n: r.name, c: r.course || '', r: r.rating, t: r.text })) }));
});
