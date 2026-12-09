// LOCAL server for your own computer (not used by Vercel): serves the website and the /api, using the SQL file data/techlearn.db
const http = require('http'), fs = require('fs'), path = require('path');

// read .env (simple KEY=VALUE lines)
try {
  fs.readFileSync(path.join(__dirname, '.env'), 'utf8').split(/\r?\n/).forEach(l => {
    const m = l.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (m && !l.trim().startsWith('#') && process.env[m[1]] === undefined) process.env[m[1]] = m[2].replace(/^["']|["']$/g, '');
  });
} catch (e) {}
process.env.DB_MODE = process.env.DB_MODE || 'sqlite';
if (!process.env.ADMIN_PASSWORD || !process.env.SESSION_SECRET) {
  console.error('\nAdmin password ya session secret set nahi hai. Pehle yeh chalaiye:  npm run setup\n');
  process.exit(1);
}

const PORT = parseInt(process.env.PORT, 10) || 3000;
const HOST = process.env.HOST || '127.0.0.1';
const index = () => fs.readFileSync(path.join(__dirname, 'index.html'));

http.createServer((req, res) => {
  const u = new URL(req.url, 'http://localhost');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  if (u.pathname.startsWith('/api/')) {
    const rel = u.pathname.replace(/\/+$/, '') + '.js';
    const file = path.normalize(path.join(__dirname, rel));
    if (!file.startsWith(path.join(__dirname, 'api') + path.sep) || path.basename(file).startsWith('_') || !fs.existsSync(file)) {
      res.statusCode = 404; res.setHeader('Content-Type', 'application/json'); return res.end('{"error":"Not found"}');
    }
    req.query = Object.fromEntries(u.searchParams);
    return require(file)(req, res);
  }
  if (u.pathname === '/' || u.pathname === '/index.html') {
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    return res.end(index());
  }
  res.statusCode = 404; res.end('Not found');
}).listen(PORT, HOST, () => {
  console.log('\nTech Learn website chal rahi hai:  http://localhost:' + PORT);
  console.log('Database file:  ' + path.join(__dirname, 'data', 'techlearn.db'));
  console.log('Band karne ke liye: Control + C\n');
});
