# Tech Learn: Backend setup (Vercel + Supabase)

Is project mein website (`index.html`) aur backend (`api/` folder) dono hain.
Database free Supabase par rahega, hosting free Vercel par.

## Kya kya kaam karega
- **Enroll / Demo form:** submit karte hi request aapke admin panel mein save hoti hai.
- **Feedback form:** review pehle "pending" mein jata hai. Aap admin panel se approve karenge tabhi website par dikhega.
- **Student login:** admin student banata hai (username + password), student apna course aur progress dekhta hai.
- **Admin panel:** students, enquiries aur reviews teeno manage hote hain.

## Step 1: Supabase (database)
1. supabase.com par free account banaiye, **New project** dabaiye (naam: techlearn, ek password rakhiye).
2. Project ban jaye to left menu mein **SQL Editor -> New query** kholiye.
3. `database/supabase.sql` file ka poora text paste kijiye aur **Run** dabaiye. "Success" aana chahiye.
4. **Project Settings -> API** kholiye. Wahan se do cheezein copy kijiye:
   - **Project URL**
   - **service_role** key (yeh secret hai, kisi ko mat dijiye, website ke code mein mat daaliye)

## Step 2: GitHub par code daaliye
1. github.com par **New repository** banaiye (naam: techlearn).
2. Is folder ki **saari files aur api folder** upload kijiye (`index.html`, `api/`, `package.json`, `vercel.json`, `database/supabase.sql`). Folder ka structure waisa hi rehna chahiye.

## Step 3: Vercel par live kijiye
1. vercel.com par GitHub se login kijiye. **Add New -> Project** -> apni techlearn repository **Import**.
2. Deploy dabane se PEHLE **Environment Variables** kholiye aur yeh 5 add kijiye:

| Name | Value |
|---|---|
| `SUPABASE_URL` | Step 1 ka Project URL |
| `SUPABASE_SERVICE_KEY` | Step 1 ki service_role key |
| `ADMIN_USERNAME` | admin (ya jo naam chahiye) |
| `ADMIN_PASSWORD` | ek mazboot password (kam se kam 10 characters) |
| `SESSION_SECRET` | koi bhi lamba random text (kam se kam 32 characters) |

3. **Deploy** dabaiye. Agar variables baad mein add kiye, to **Deployments -> Redeploy** zaroor kijiye.

## Step 4: Test kijiye
1. Website kholiye, **book a demo** form bharke **submit** dabaiye.
2. Address ke aage `#login` likhiye (ya menu mein **login**), **admin** tab chuniye, apna username/password daaliye.
3. **enquiries** tab mein aapki test request dikhni chahiye.
4. **students** tab se ek student banaiye, phir logout karke us student se login kijiye.

## Roz ka kaam
- Nayi enquiry aate hi admin panel ke **enquiries** tab mein dikhti hai. Baat karne ke baad **contacted** dabaiye.
- Student ke feedback **reviews** tab mein aate hain. **approve** dabate hi website par slider mein dikhne lagte hain (30 second tak lag sakte hain).
- Student ka progress **students** tab mein number badal ke **save** kijiye.

## Dhyan dene wali baatein
- Free Supabase project kuch din use na hone par pause ho sakta hai. Pause ho to Supabase dashboard se **Restore** kijiye.
- `ADMIN_PASSWORD` aur `service_role` key kisi ko mat bhejiye. Agar leak ho jaye to Supabase aur Vercel mein badal dijiye.
- Student ka password bhoolne par admin panel mein naya student/password banaiye (ya mujhse reset ka option mangiye).
- Local test: `DB_MODE=memory ADMIN_PASSWORD=test1234 SESSION_SECRET=0123456789abcdef0123456789abcdef node test/server.js` phir `node test/api.test.js`.
