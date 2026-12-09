# COACHING WEBSITE (Tech Learn)

Is folder mein pura kaam hai: website (`index.html`), backend (`api/`) aur SQL database (`database/`).
Yeh folder Mac par yahan rakhiye:  `/Users/piyushdata/Documents/COACHING WEBSITE`

## A) Apne computer par chalana (SQL database file ke saath)
1. nodejs.org se **LTS** version install kijiye (ek baar).
2. **Start Website.command** par double-click kijiye.
   - Pehli baar Mac rok sakta hai: file par **right-click -> Open -> Open** kijiye.
   - Pehli baar yeh admin username aur password poochega, aur database `data/techlearn.db` apne aap ban jayega.
3. Browser mein website khul jayegi: http://localhost:3000
4. Admin panel: menu mein **login** -> **admin** tab.

Terminal se chalana ho to:
```
cd "/Users/piyushdata/Documents/COACHING WEBSITE"
npm install
npm run setup
npm start
```
Database ka backup: **Backup Database.command** (copy `backups/` folder mein jati hai).
Data dekhna ho to `data/techlearn.db` ko free app "DB Browser for SQLite" se kholiye.

## B) Internet par live karna (GitHub + Vercel)
Online ke liye cloud database chahiye (Supabase). Poora tarika `SETUP-VERCEL.md` mein hai.

GitHub par code bhejne ka sabse safe tarika (folder ka structure kharab nahi hota):
```
cd "/Users/piyushdata/Documents/COACHING WEBSITE"
git init
git add .
git commit -m "Tech Learn website"
git branch -M main
git remote add origin https://github.com/AAPKA-USERNAME/techlearn.git
git push -u origin main
```
(`.gitignore` ki wajah se aapka `.env` aur database GitHub par nahi jayega.)

## Vercel par error aaye to
1. GitHub repository kholkar dekhiye: **index.html** aur **api** folder sabse upar (root mein) dikhne chahiye. Agar sab kuch ek aur folder ke andar hai, to Vercel mein **Settings -> General -> Root Directory** mein us folder ka naam daaliye.
2. **api** folder ke andar `admin` folder aur sab `.js` files dikhni chahiye. Agar nahi, to upload adhura hua tha.
3. Vercel **Settings -> Environment Variables** mein 5 variables hone chahiye (`SETUP-VERCEL.md` dekhiye). `DB_MODE` yahan mat daaliye. Variable add karne ke baad **Redeploy** kijiye.
4. Vercel **Settings -> General -> Framework Preset** = **Other**. Build Command aur Output Directory khaali chhodiye (Override band).
5. Phir bhi error aaye to Vercel ke **Deployments -> failed deployment -> Build Logs** ka aakhri hissa bhejiye.
