// One-time setup: creates the .env file (admin login + secret) and the database.
const fs = require('fs'), path = require('path'), crypto = require('crypto'), readline = require('readline');
const envFile = path.join(__dirname, '..', '.env');
if (fs.existsSync(envFile)) { console.log('.env pehle se hai. Naya banane ke liye us file ko delete kijiye.'); process.exit(0); }
const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
const ask = q => new Promise(r => rl.question(q, r));
(async () => {
  console.log('\n=== Tech Learn setup ===\n');
  const user = (await ask('Admin username [admin]: ')).trim() || 'admin';
  let pass = '';
  while (pass.length < 8) { pass = (await ask('Admin password (kam se kam 8 characters): ')).trim(); }
  rl.close();
  fs.writeFileSync(envFile, [
    'DB_MODE=sqlite',
    'PORT=3000',
    'ADMIN_USERNAME=' + user,
    'ADMIN_PASSWORD=' + pass,
    'SESSION_SECRET=' + crypto.randomBytes(32).toString('hex'),
    ''
  ].join('\n'));
  process.env.DB_MODE = 'sqlite';
  await require('../api/_db').select('students', { limit: 1 }); // creates data/techlearn.db with all tables
  console.log('\nSetup poora hua. Database ban gaya: data/techlearn.db');
  console.log('Ab website chalane ke liye:  npm start\n');
})();
