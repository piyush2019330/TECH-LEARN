#!/bin/bash
cd "$(dirname "$0")"
if ! command -v node >/dev/null 2>&1; then
  echo "Node.js install nahi hai. nodejs.org se LTS version install kijiye, phir yeh file dobara kholiye."
  read -p "Enter dabaiye..."; exit 1
fi
[ -d node_modules ] || npm install
[ -f .env ] || node scripts/setup.js
(sleep 2; open "http://localhost:3000") &
npm start
