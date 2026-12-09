// Runs the API tests against a throw-away SQL database (does not touch your real data).
const { spawn } = require('child_process'), fs = require('fs'), os = require('os'), path = require('path');
const dbFile = path.join(os.tmpdir(), 'techlearn-test-' + Date.now() + '.db');
const env = Object.assign({}, process.env, { DB_MODE: 'sqlite', SQLITE_FILE: dbFile, ADMIN_PASSWORD: 'test1234', SESSION_SECRET: '0123456789abcdef0123456789abcdef', PORT: '3199' });
const srv = spawn('node', [path.join(__dirname, '..', 'local-server.js')], { env, stdio: 'ignore' });
setTimeout(() => {
  const t = spawn('node', [path.join(__dirname, 'api.test.js')], { env, stdio: 'inherit' });
  t.on('exit', c => { srv.kill(); try { fs.unlinkSync(dbFile); } catch (e) {} process.exit(c); });
}, 1500);
