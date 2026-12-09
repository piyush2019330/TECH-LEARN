const crypto = require('crypto');

function send(res, code, obj) {
  res.statusCode = code;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.end(JSON.stringify(obj));
}

async function body(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  if (typeof req.body === 'string') { try { return JSON.parse(req.body); } catch (e) { return {}; } }
  const chunks = [];
  let size = 0;
  for await (const c of req) {
    size += c.length;
    if (size > 20000) return {};
    chunks.push(c);
  }
  try { return JSON.parse(Buffer.concat(chunks).toString() || '{}'); } catch (e) { return {}; }
}

const clean = (v, max) => String(v == null ? '' : v).replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, max);
const isEmail = v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) && v.length <= 120;

// ---- tokens (HMAC signed, no external packages) ----
function secret() {
  const s = process.env.SESSION_SECRET;
  if (!s || s.length < 16) throw new Error('SESSION_SECRET is missing or too short');
  return s;
}
const b64u = b => Buffer.from(b).toString('base64url');
const mac = data => crypto.createHmac('sha256', secret()).update(data).digest('base64url');

function sign(payload, hours) {
  const p = b64u(JSON.stringify(Object.assign({}, payload, { exp: Date.now() + (hours || 12) * 3600 * 1000 })));
  return p + '.' + mac(p);
}
function verify(token) {
  if (!token || token.indexOf('.') < 0) return null;
  const [p, sig] = token.split('.');
  const good = mac(p);
  const a = Buffer.from(sig || ''), b = Buffer.from(good);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    const data = JSON.parse(Buffer.from(p, 'base64url').toString());
    return data.exp > Date.now() ? data : null;
  } catch (e) { return null; }
}
function auth(req, role) {
  const h = req.headers.authorization || '';
  const data = verify(h.startsWith('Bearer ') ? h.slice(7) : '');
  if (!data) return null;
  return !role || data.role === role ? data : null;
}

// ---- passwords (scrypt) ----
function hashPw(pw) {
  const salt = crypto.randomBytes(16).toString('hex');
  return salt + ':' + crypto.scryptSync(pw, salt, 64).toString('hex');
}
function checkPw(pw, stored) {
  if (!stored || stored.indexOf(':') < 0) return false;
  const [salt, h] = stored.split(':');
  const t = crypto.scryptSync(pw, salt, 64), x = Buffer.from(h, 'hex');
  return t.length === x.length && crypto.timingSafeEqual(t, x);
}
function safeEqual(a, b) {
  const x = Buffer.from(String(a)), y = Buffer.from(String(b));
  return x.length === y.length && crypto.timingSafeEqual(x, y);
}

// ---- tiny best-effort rate limiter (per server instance) ----
const hits = {};
function limited(key, max, windowMs) {
  const now = Date.now();
  hits[key] = (hits[key] || []).filter(t => now - t < windowMs);
  if (hits[key].length >= max) return true;
  hits[key].push(now);
  return false;
}
const ip = req => String((req.headers['x-forwarded-for'] || (req.socket && req.socket.remoteAddress) || 'x')).split(',')[0].trim();

function wrap(handler) {
  return async (req, res) => {
    try { await handler(req, res); }
    catch (e) {
      console.error(e);
      send(res, e.status || 500, { error: e.status === 409 ? 'Already exists' : (e.status === 400 ? 'Invalid request' : 'Server error') });
    }
  };
}

module.exports = { send, body, clean, isEmail, sign, verify, auth, hashPw, checkPw, safeEqual, limited, ip, wrap };
