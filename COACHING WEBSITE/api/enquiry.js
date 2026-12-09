// POST /api/enquiry  (public) - enrollment, demo booking and student feedback
const L = require('./_lib');
const db = require('./_db');

module.exports = L.wrap(async (req, res) => {
  if (req.method !== 'POST') return L.send(res, 405, { error: 'Method not allowed' });
  if (L.limited('enq:' + L.ip(req), 8, 60 * 60 * 1000)) return L.send(res, 429, { error: 'Too many requests. Please try again later.' });
  const b = await L.body(req);
  if (b.website) return L.send(res, 200, { ok: true }); // honeypot: bots fill this hidden field

  const type = L.clean(b.type, 10);
  if (!['enroll', 'demo', 'feedback'].includes(type)) return L.send(res, 400, { error: 'Invalid type' });
  const name = L.clean(b.name, 80);
  if (name.length < 2) return L.send(res, 400, { error: 'Please enter your name' });
  const course = L.clean(b.course, 80);
  const email = L.clean(b.email, 120);
  const row = { type, name, course, email: email || null, status: 'new', consent: false, rating: null, message: null };

  if (type === 'feedback') {
    const text = L.clean(b.message, 400);
    const rating = parseInt(b.rating, 10);
    if (text.length < 10) return L.send(res, 400, { error: 'Please write your review (at least 10 characters)' });
    if (!(rating >= 1 && rating <= 5)) return L.send(res, 400, { error: 'Invalid rating' });
    if (b.consent !== true) return L.send(res, 400, { error: 'Permission is required to show your review' });
    if (email && !L.isEmail(email)) return L.send(res, 400, { error: 'Invalid email' });
    Object.assign(row, { rating, message: text, consent: true });
    await db.insert('enquiries', row);
    await db.insert('reviews', { name, course, rating, text, approved: false }); // shown only after admin approval
  } else {
    if (!L.isEmail(email)) return L.send(res, 400, { error: 'Please enter a valid email address' });
    await db.insert('enquiries', row);
  }
  L.send(res, 200, { ok: true });
});
