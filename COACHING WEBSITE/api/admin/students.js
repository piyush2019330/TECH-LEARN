// /api/admin/students  (admin token) GET list, POST create, PATCH update, DELETE remove
const L = require('../_lib');
const db = require('../_db');

const pub = s => ({ id: s.id, name: s.name, username: s.username, course: s.course, progress: s.progress, created_at: s.created_at });

module.exports = L.wrap(async (req, res) => {
  if (!L.auth(req, 'admin')) return L.send(res, 401, { error: 'Admin login required' });

  if (req.method === 'GET') {
    const rows = await db.select('students', { order: 'created_at', limit: 500 });
    return L.send(res, 200, { students: rows.map(pub) });
  }
  const b = await L.body(req);

  if (req.method === 'POST') {
    const name = L.clean(b.name, 80), username = L.clean(b.username, 40).toLowerCase();
    const password = String(b.password || ''), course = L.clean(b.course, 80);
    const progress = Math.max(0, Math.min(100, parseInt(b.progress, 10) || 0));
    if (name.length < 2 || !/^[a-z0-9._-]{3,40}$/.test(username)) return L.send(res, 400, { error: 'Name needed. Username: 3-40 letters, numbers, dot, dash or underscore' });
    if (password.length < 6) return L.send(res, 400, { error: 'Password must be at least 6 characters' });
    const s = await db.insert('students', { name, username, course, progress, password_hash: L.hashPw(password) });
    return L.send(res, 200, { student: pub(s) });
  }

  if (req.method === 'PATCH') {
    const id = L.clean(b.id, 60);
    if (!id) return L.send(res, 400, { error: 'id required' });
    const patch = {};
    if (b.progress !== undefined) patch.progress = Math.max(0, Math.min(100, parseInt(b.progress, 10) || 0));
    if (b.course !== undefined) patch.course = L.clean(b.course, 80);
    if (b.name !== undefined) patch.name = L.clean(b.name, 80);
    if (b.password) {
      if (String(b.password).length < 6) return L.send(res, 400, { error: 'Password must be at least 6 characters' });
      patch.password_hash = L.hashPw(String(b.password));
    }
    if (!Object.keys(patch).length) return L.send(res, 400, { error: 'Nothing to update' });
    await db.update('students', { id }, patch);
    return L.send(res, 200, { ok: true });
  }

  if (req.method === 'DELETE') {
    const id = L.clean(b.id || (req.query && req.query.id), 60);
    if (!id) return L.send(res, 400, { error: 'id required' });
    await db.remove('students', { id });
    return L.send(res, 200, { ok: true });
  }
  L.send(res, 405, { error: 'Method not allowed' });
});
