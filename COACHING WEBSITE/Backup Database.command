#!/bin/bash
cd "$(dirname "$0")"
mkdir -p backups
if [ -f data/techlearn.db ]; then
  cp data/techlearn.db "backups/techlearn-$(date +%Y-%m-%d-%H%M).db"
  echo "Backup ban gaya: backups folder mein."
else
  echo "Abhi database file nahi hai."
fi
read -p "Enter dabaiye..."
