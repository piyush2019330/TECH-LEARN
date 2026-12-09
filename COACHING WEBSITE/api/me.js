// GET /api/me  (student token) - own profile and progress
const L = require('./_lib');
const db = require('./_db');

module.exports = L.wrap(async (req, res) => {
  const a = L.auth(req, 'student');
  if (!a) return L.send(res, 401, { error: 'Please log in again' });
  const s = (await db.select('students', { eq: { id: a.sub }, limit: 1 }))[0];
  if (!s) return L.send(res, 401, { error: 'Account not found' });
  L.send(res, 200, { name: s.name, username: s.username, course: s.course, progress: s.progress });
});
