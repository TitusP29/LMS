# INTERGRID IT LMS — Production Deployment Plan

**Version:** 2.0.0  
**Date:** 2026-12-09  
**Owners:** Kagiso (DevOps & Deployment Engineer), Jude (Backend & Architecture)  
**Status:** Architecture Aligned — Ready for Provisioning & Approval

---

## 1. Hosting Architecture Overview

```text
User Browser
    │
    ▼ HTTPS
Custom Domain (Intergrid DNS)
    │
    ▼
Vercel (Frontend: Vite + React 19 SPA)
    │
    │ HTTPS API Requests (Authorization: Bearer <Supabase JWT>)
    ▼
Render (Backend: Node.js + Express API)
    │
    ├──► Supabase Auth (JWT Verification)
    │
    └──► MongoDB Atlas (Mongoose ODM over TLS)
```

- **Security Boundary:** The frontend **never** connects directly to MongoDB Atlas and **never** embeds `MONGODB_URI` or server secrets in client bundles.

---

## 2. Vercel Frontend Deployment

- **Git Repository:** Connected to main Git repository; Production Branch: `main`.
- **Root Directory:** `LMS`
- **Framework Preset:** Vite
- **Build Command:** `npm run build` (or `pnpm run build` — runs `vite build`)
- **Output Directory:** `dist`
- **SPA Routing (`LMS/vercel.json` — to be added on approval):**
  ```json
  {
    "rewrites": [
      { "source": "/(.*)", "destination": "/index.html" }
    ]
  }
  ```
- **Preview Deployments:** Enabled for PR branches; add preview Vercel URLs to Render's `ALLOWED_ORIGINS` if testing against staging.
- **Environment Variables (Vercel Dashboard — Public `VITE_*` only):**
  - `VITE_API_URL` = `https://api.<your-domain>` (Render backend URL)
  - `VITE_SUPABASE_URL` = `https://<project-ref>.supabase.co`
  - `VITE_SUPABASE_ANON_KEY` = `<supabase-anon-public-key>`

---

## 3. Render Backend Deployment

- **Git Repository:** Connected to main Git repository; Production Branch: `main`.
- **Service Type:** Web Service
- **Root Directory:** `LMS`
- **Runtime:** Node.js (Node 20+ / 22+)
- **Build Command:** `npm install` (or `npm ci && npm run build:backend` once added)
- **Start Command:** `npm run start` (to be added in `package.json`: `npx tsx backend/server.ts` or `node dist-backend/server.js`)
- **Health Check Path:** `/api/health` (returns `200 OK` with `database.connected: true`)
- **Environment Variables (Render Dashboard — Secrets):**
  - `NODE_ENV` = `production`
  - `PORT` = `10000` (or Render-injected `PORT`)
  - `MONGODB_URI` = `mongodb+srv://<user>:<password>@<cluster>.mongodb.net/<dbName>?retryWrites=true&w=majority`
  - `SUPABASE_URL` = `https://<project-ref>.supabase.co`
  - `SUPABASE_ANON_KEY` = `<supabase-anon-key>`
  - `ALLOWED_ORIGINS` = `https://www.<your-domain>,https://<your-domain>`
  - `RATE_LIMIT_WINDOW_MS` = `900000`
  - `RATE_LIMIT_MAX` = `100`

---

## 4. MongoDB Atlas Configuration

- **Database Name:** Dedicated production database (e.g., `intergrid_lms_prod`), separate from development/staging.
- **Database User:** Least-privilege user with `readWrite` role scoped to the LMS database only.
- **Connection Pooling:** Configured in `backend/config/db.ts` (`maxPoolSize: 20`, `minPoolSize: 2`, `serverSelectionTimeoutMS: 5000`).
- **Network Access:** Add Render's static outbound IP addresses (available on Render paid plans) to MongoDB Atlas **IP Access List**. Avoid `0.0.0.0/0` in production unless Render dynamic IPs require temporary allowlisting with strong SCRAM-SHA-256 credentials.
- **Backups:** Enable Atlas automated cloud backups / point-in-time recovery before launch.

---

## 5. Intergrid cPanel Domain & DNS Configuration

> **Important Distinction:**
> - **Domain Registrar:** Intergrid holds the domain registration.
> - **DNS Management:** Managed via Intergrid cPanel **Zone Editor**.
> - **Web Hosting vs. App Hosting:** Although Intergrid provides cPanel hosting, the React frontend is hosted on **Vercel** and the Express API on **Render**. **Do not** upload the React/Express app to cPanel `public_html`, and **do not** change nameservers unless explicitly approved.

### Step-by-Step DNS Setup (Using Exact Values from Vercel & Render Dashboards)

1. **Access Intergrid cPanel:** Log in to the Intergrid client portal → open **cPanel** → navigate to **Domains → Zone Editor**.
2. **Obtain Exact DNS Targets First (Do Not Guess):**
   - In **Vercel Dashboard → Project → Settings → Domains**, add `www.<your-domain>` and `<your-domain>` and copy the exact `A` record IP and `CNAME` target shown by Vercel.
   - In **Render Dashboard → Web Service → Settings → Custom Domains**, add `api.<your-domain>` and copy the exact `CNAME` target (`<service>.onrender.com`) and any TXT verification record shown by Render.
3. **Configure Root Domain (`<your-domain>`):** Update/create the `A` record (or ALIAS if supported) pointing `@` to Vercel's exact IP from Step 2, and configure Vercel to redirect apex → `www.<your-domain>` (or vice versa).
4. **Configure `www` Subdomain (`www.<your-domain>`):** Update/create the `CNAME` record pointing `www` to Vercel's exact CNAME target from Step 2.
5. **Configure `api` Subdomain (`api.<your-domain>`):** Create a `CNAME` record pointing `api` to Render's exact `<service>.onrender.com` target from Step 2.
6. **Verify DNS Propagation:**
   ```bash
   dig +short www.<your-domain> CNAME
   dig +short <your-domain> A
   dig +short api.<your-domain> CNAME
   ```
7. **SSL/TLS Certificates:**
   - **Vercel** automatically provisions Let's Encrypt TLS certificates for `www.<your-domain>` and `<your-domain>` once DNS propagates.
   - **Render** automatically provisions TLS certificates for `api.<your-domain>` once DNS propagates and domain verification completes.
   - Verify HTTPS across all endpoints (`curl -I https://www.<your-domain>`, `curl -I https://api.<your-domain>/api/health`).

---

## 6. Deployment Sequence & Rollback

1. **Database:** Provision Atlas cluster → run `MONGODB_URI="..." npx tsx backend/seed/seedDatabase.ts` to ensure indexes.
2. **Backend (Render):** Deploy `main` → verify `GET /api/health` returns `200 OK` with `database.connected: true`.
3. **Frontend (Vercel):** Set `VITE_API_URL` to Render URL → deploy `main` → verify SPA routes & auth flow.
4. **DNS & Cutover:** Apply Intergrid cPanel Zone Editor records → wait for SSL issuance → update `ALLOWED_ORIGINS` on Render and `VITE_API_URL` on Vercel to custom domains → redeploy.
5. **Rollback:** In Vercel, promote the previous working deployment in **Deployments**; in Render, click **Manual Deploy → Rollback** to the previous commit; restore Atlas snapshot if a database change was involved.
