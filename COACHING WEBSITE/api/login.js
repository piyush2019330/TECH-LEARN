// POST /api/login  { role: "student" | "admin", username, password }
const L = require('./_lib');
const db = require('./_db');

const wait = ms => new Promise(r => setTimeout(r, ms));

module.exports = L.wrap(async (req, res) => {
  if (req.method !== 'POST') return L.send(res, 405, { error: 'Method not allowed' });
  if (L.limited('login:' + L.ip(req), 10, 15 * 60 * 1000)) return L.send(res, 429, { error: 'Too many attempts. Try again in 15 minutes.' });
  const b = await L.body(req);
  const role = b.role === 'admin' ? 'admin' : 'student';
  const username = L.clean(b.username, 60).toLowerCase();
  const password = String(b.password || '').slice(0, 200);
  const fail = async () => { await wait(600); return L.send(res, 401, { error: 'Invalid username or password' }); };

  if (role === 'admin') {
    const u = (process.env.ADMIN_USERNAME || 'admin').toLowerCase();
    const p = process.env.ADMIN_PASSWORD;
    if (!p) return L.send(res, 500, { error: 'Admin login is not configured' });
    if (!(L.safeEqual(username, u) && L.safeEqual(password, p))) return fail();
    return L.send(res, 200, { token: L.sign({ role: 'admin', sub: 'admin' }, 8), role: 'admin' });
  }

  const rows = await db.select('students', { eq: { username }, limit: 1 });
  const s = rows[0];
  if (!s || !L.checkPw(password, s.password_hash)) return fail();
  L.send(res, 200, {
    token: L.sign({ role: 'student', sub: s.id }, 12),
    role: 'student', name: s.name, username: s.username, course: s.course, progress: s.progress
  });
});
