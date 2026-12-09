// /api/admin/enquiries  (admin token) GET list, PATCH status, DELETE
const L = require('../_lib');
const db = require('../_db');

module.exports = L.wrap(async (req, res) => {
  if (!L.auth(req, 'admin')) return L.send(res, 401, { error: 'Admin login required' });
  if (req.method === 'GET') {
    const rows = await db.select('enquiries', { order: 'created_at', limit: 300 });
    return L.send(res, 200, { enquiries: rows });
  }
  const b = await L.body(req);
  const id = L.clean(b.id, 60);
  if (!id) return L.send(res, 400, { error: 'id required' });
  if (req.method === 'PATCH') {
    const status = L.clean(b.status, 20);
    if (!['new', 'contacted', 'done'].includes(status)) return L.send(res, 400, { error: 'Invalid status' });
    await db.update('enquiries', { id }, { status });
    return L.send(res, 200, { ok: true });
  }
  if (req.method === 'DELETE') {
    await db.remove('enquiries', { id });
    return L.send(res, 200, { ok: true });
  }
  L.send(res, 405, { error: 'Method not allowed' });
});
