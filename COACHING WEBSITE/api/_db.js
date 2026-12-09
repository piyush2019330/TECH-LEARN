// Database layer. Same functions for every backend, chosen by DB_MODE:
//   sqlite   -> local SQL database file (data/techlearn.db), used on your own computer
//   memory   -> temporary, only for automated tests
//   (default)-> Supabase cloud database (used on Vercel)
const fs = require('fs');
const path = require('path');

const TABLES = ['students', 'enquiries', 'reviews'];
const BOOLS = ['approved', 'consent'];
const mode = () => process.env.DB_MODE || 'supabase';
const okTable = t => { if (!TABLES.includes(t)) throw new Error('bad table'); return t; };
const okCol = c => { if (!/^[a-z_]+$/.test(c)) throw new Error('bad column'); return c; };

/* ------------------------- SQLite (local) ------------------------- */
let lite = null;
function sqlite() {
  if (lite) return lite;
  let Database;
  try { Database = require('better-sqlite3'); }
  catch (e) { throw new Error('SQL database driver install nahi hua. Terminal mein yeh chalaiye: npm install better-sqlite3'); }
  const file = process.env.SQLITE_FILE || path.join(__dirname, '..', 'data', 'techlearn.db');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  lite = new Database(file);
  lite.pragma('journal_mode = WAL');
  lite.exec(fs.readFileSync(path.join(__dirname, '..', 'database', 'schema.sql'), 'utf8'));
  return lite;
}
const toDb = v => (typeof v === 'boolean' ? (v ? 1 : 0) : v);
const fromDb = r => { if (r) BOOLS.forEach(k => { if (k in r) r[k] = !!r[k]; }); return r; };
function liteErr(e) {
  if (e && /UNIQUE/.test(e.code + e.message)) e.status = 409;
  else if (e && /CHECK|NOT NULL/.test(e.code + e.message)) e.status = 400;
  return e;
}
function where(eq) {
  const keys = Object.keys(eq || {}).map(okCol);
  return { sql: keys.length ? ' WHERE ' + keys.map(k => k + ' = ?').join(' AND ') : '', vals: keys.map(k => toDb(eq[k])) };
}
const liteDb = {
  select(table, o) {
    const w = where(o.eq);
    let q = 'SELECT * FROM ' + okTable(table) + w.sql;
    if (o.order) q += ' ORDER BY ' + okCol(o.order) + ' DESC';
    q += ' LIMIT ' + (parseInt(o.limit, 10) || 1000);
    return sqlite().prepare(q).all(...w.vals).map(fromDb);
  },
  insert(table, row) {
    const cols = Object.keys(row).map(okCol);
    try {
      return fromDb(sqlite().prepare(`INSERT INTO ${okTable(table)} (${cols.join(',')}) VALUES (${cols.map(() => '?').join(',')}) RETURNING *`).get(...cols.map(c => toDb(row[c]))));
    } catch (e) { throw liteErr(e); }
  },
  update(table, eq, patch) {
    const cols = Object.keys(patch).map(okCol), w = where(eq);
    try {
      return sqlite().prepare(`UPDATE ${okTable(table)} SET ${cols.map(c => c + ' = ?').join(',')}${w.sql} RETURNING *`).all(...cols.map(c => toDb(patch[c])), ...w.vals).map(fromDb);
    } catch (e) { throw liteErr(e); }
  },
  remove(table, eq) {
    const w = where(eq);
    sqlite().prepare('DELETE FROM ' + okTable(table) + w.sql).run(...w.vals);
    return [];
  }
};

/* ------------------------- Memory (tests) ------------------------- */
const mem = { students: [], enquiries: [], reviews: [] };
let seq = 1;
const matches = (r, eq) => Object.keys(eq || {}).every(k => String(r[k]) === String(eq[k]));
const memDb = {
  select(table, o) {
    let rows = mem[table].filter(r => matches(r, o.eq));
    if (o.order) rows = rows.slice().sort((a, b) => (a[o.order] < b[o.order] ? 1 : -1));
    return rows.slice(0, o.limit || 1000).map(r => Object.assign({}, r));
  },
  insert(table, row) {
    if (table === 'students' && mem.students.some(s => s.username === row.username)) { const e = new Error('duplicate'); e.status = 409; throw e; }
    const r = Object.assign({ id: String(seq++), created_at: new Date().toISOString() }, row);
    mem[table].push(r);
    return Object.assign({}, r);
  },
  update(table, eq, patch) {
    const rows = mem[table].filter(r => matches(r, eq));
    rows.forEach(r => Object.assign(r, patch));
    return rows.map(r => Object.assign({}, r));
  },
  remove(table, eq) { mem[table] = mem[table].filter(r => !matches(r, eq)); return []; }
};

/* ------------------------- Supabase (cloud) ------------------------- */
async function sb(method, table, query, body) {
  const url = process.env.SUPABASE_URL, key = process.env.SUPABASE_SERVICE_KEY;
  if (!url || !key) throw new Error('Database is not configured');
  const r = await fetch(`${url}/rest/v1/${okTable(table)}${query || ''}`, {
    method,
    headers: { apikey: key, Authorization: 'Bearer ' + key, 'Content-Type': 'application/json', Prefer: 'return=representation' },
    body: body ? JSON.stringify(body) : undefined
  });
  const text = await r.text();
  let data = null;
  try { data = text ? JSON.parse(text) : null; } catch (e) { data = null; }
  if (!r.ok) {
    const err = new Error((data && data.message) || 'Database error');
    err.status = /duplicate|unique/i.test(err.message) ? 409 : (r.status === 400 ? 400 : 500);
    throw err;
  }
  return data;
}
const qs = (eq, extra) => Object.keys(eq || {}).map(k => `${okCol(k)}=eq.${encodeURIComponent(eq[k])}`).concat(extra || []);
const cloudDb = {
  select(table, o) {
    const extra = ['select=*'];
    if (o.order) extra.push(`order=${okCol(o.order)}.desc`);
    if (o.limit) extra.push(`limit=${parseInt(o.limit, 10)}`);
    return sb('GET', table, '?' + qs(o.eq, extra).join('&'));
  },
  async insert(table, row) { return (await sb('POST', table, '', row))[0]; },
  update(table, eq, patch) { return sb('PATCH', table, '?' + qs(eq).join('&'), patch); },
  remove(table, eq) { return sb('DELETE', table, '?' + qs(eq).join('&')); }
};

const pick = () => (mode() === 'sqlite' ? liteDb : mode() === 'memory' ? memDb : cloudDb);
exports.select = async (table, opt) => pick().select(table, opt || {});
exports.insert = async (table, row) => pick().insert(table, row);
exports.update = async (table, eq, patch) => pick().update(table, eq, patch);
exports.remove = async (table, eq) => pick().remove(table, eq);
