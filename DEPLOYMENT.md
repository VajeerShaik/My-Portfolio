# Deployment & Supabase Setup Guide

This guide walks you through connecting **Supabase** (PostgreSQL database, Auth, Row Level Security, and Storage), pushing to **GitHub**, publishing with **Lovable** (or Vercel/Netlify), and connecting a **custom domain**.

---

## 1. Run Locally (Quick Start)

```bash
npm install
npm run dev
```

Open the printed local URL (usually `http://localhost:5173`).

> Before connecting Supabase, the site runs in **Local Preview Mode** so you can inspect the design and test direct editing right away in your browser. Changes persist in `localStorage` until you connect Supabase.

---

## 2. Create & Configure Supabase Backend

1. Go to [https://supabase.com](https://supabase.com) and create a new project.
2. Open **SQL Editor → New Query**.
3. Copy the entire contents of [`supabase/schema.sql`](./supabase/schema.sql) and click **Run**.
   - Creates all 10 tables: `profiles`, `skill_categories`, `skills`, `projects`, `learning_journey`, `education`, `certifications`, `resumes`, `social_links`, and `contact_messages`.
   - Enables **Row Level Security (RLS)** on every table.
   - Creates Storage buckets: `portfolio-media` (photos, custom icons, project screenshots, certificates) and `portfolio-resumes` (PDF resumes).
   - Seeds your real profile info, 7 skill categories, 25 initial skills, B.Tech Big Data Analytics education at Parul University, and editable social link placeholders — with **zero fake projects, certificates, or achievements**.

---

## 3. Create Your Sole Owner Login Account

1. In Supabase Dashboard, go to **Authentication → Users → Add User → Create new user**.
2. Enter your own email and a strong password, and check **Auto Confirm User**.
3. In **Authentication → Sign In / Providers → Email**, disable **"Allow new users to sign up"** (recommended so nobody else can even register).
4. Link that account as the sole portfolio owner by running this SQL query (replace `YOUR_OWNER_EMAIL`):

```sql
UPDATE public.profiles
SET user_id = (SELECT id FROM auth.users WHERE email = 'YOUR_OWNER_EMAIL' LIMIT 1),
    is_owner = true
WHERE id = '00000000-0000-0000-0000-000000000001';
```

> **Security Note:** Only the user matching `profiles.user_id` with `is_owner = true` can insert, update, delete, upload files, or view contact messages. Every policy is enforced inside PostgreSQL RLS.

---

## 4. Connect Environment Variables

1. In Supabase Dashboard, open **Project Settings → API**.
2. Copy:
   - **Project URL**
   - **anon / public key** *(NEVER copy or expose the `service_role` key!)*
3. Duplicate `.env.example` as `.env` in the project root:

```env
VITE_SUPABASE_URL=https://YOUR_PROJECT_ID.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR_PUBLIC_ANON_KEY
```

4. Restart `npm run dev`. The Owner Login modal will now display **Connected to Supabase Auth & Row Level Security**.

---

## 5. Push to GitHub

```bash
git init
git add .
git commit -m "Initial commit: Shaik Vajeer Babu personal portfolio"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO_NAME.git
git push -u origin main
```

---

## 6. Publish Publicly (Lovable / Vercel / Netlify)

### Option A: Lovable Publishing
1. Open [Lovable](https://lovable.dev) and import or sync this repository via **GitHub Integration**.
2. Add your `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in Lovable's **Project Settings → Environment Variables** (or connect Supabase directly via Lovable's integration).
3. Click **Publish** to deploy live.

### Option B: Vercel (Free & Fast)
1. Import your GitHub repository on [Vercel](https://vercel.com).
2. Add environment variables: `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.
3. Framework preset: **Vite** (Build command: `npm run build`, Output directory: `dist`).
4. Click **Deploy**.

---

## 7. Connect a Custom Domain

1. Purchase a domain (e.g., `vajeerbabu.dev` or `shaikvajeerbabu.com`) from Cloudflare, Namecheap, or GoDaddy.
2. In your hosting dashboard (**Lovable → Domains** or **Vercel → Settings → Domains**), add your custom domain.
3. Add the DNS records shown by the host (`A` record pointing to the host IP and/or `CNAME` for `www`).
4. Wait for DNS propagation & automatic HTTPS/SSL certificate provisioning.
5. In **Supabase → Authentication → URL Configuration**, update **Site URL** to `https://your-custom-domain.com` and add it to **Redirect URLs**.

---

## 8. Managing Your Portfolio Without Code

1. Open your published website.
2. Click **Owner Login** in the navbar (or visit `/#/login` / footer **Owner Portal**).
3. Sign in with your Supabase owner email and password.
4. Use the floating bottom **Owner Mode** toolbar:
   - Toggle **Edit Mode** ON to reveal `+ Add Skill`, `New Category`, `+ Add Project`, `+ Add Learning Milestone`, `Add Education`, `+ Add Certificate`, `Upload Resume PDF`, `Add New Link`, and Edit/Delete icons directly in every section.
   - Click **Messages** to read private contact form submissions, mark them read, or delete them.
   - Toggle **Edit Mode** OFF to preview the exact public layout.
   - Click **Logout** to hide all editing controls completely.
