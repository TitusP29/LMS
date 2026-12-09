# INTERGRID IT LMS — Infrastructure & Hosting Architecture

**Date:** 2026-12-09  
**Owner:** Kagiso (DevOps & Deployment Engineer) / Jude  
**Status:** Target Architecture Approved — Provisioning & DNS Pending

---

## 1. Hosting Topology & Data Flow

```text
User Browser
    │
    ▼ HTTPS
Custom Domain (Intergrid DNS: www.<domain> / <domain>)
    │
    ▼
Vercel (React 19 + Vite 8 SPA)
    │
    │ HTTPS REST API + Authorization: Bearer <Supabase JWT>
    ▼
Render (Node.js + Express API at api.<domain>)
    │
    ├──► Supabase Auth (JWT verification via supabase.auth.getUser)
    │
    └──► MongoDB Atlas (Mongoose ODM over TLS, MONGODB_URI)
```

- **Strict Boundary:** The frontend NEVER connects directly to MongoDB Atlas and NEVER holds `MONGODB_URI` or Supabase service-role keys.

---

## 2. Responsibility Split (Intergrid cPanel vs. External Hosting)

| Role | Provider | Purpose |
|------|----------|---------|
| Domain Registrar & DNS Zone | **Intergrid cPanel** | Manages domain registration and DNS records (`A`, `CNAME`, `TXT`) via cPanel Zone Editor. **Does NOT host the React or Express app.** |
| Frontend Hosting | **Vercel** | Builds `LMS/` (`vite build` → `dist/`), serves static assets + SPA rewrites, terminates TLS for `www.<domain>` / `<domain>`. |
| Backend Hosting | **Render** | Runs Express API (`backend/server.ts`), terminates TLS for `api.<domain>`, monitors `/api/health`. |
| Database | **MongoDB Atlas** | Managed MongoDB cluster with automated backups, connection pooling, and IP allowlisting. |
| Authentication | **Supabase Auth** | Managed user authentication, password hashing, and JWT issuance. |

---

## 3. Environment Separation

- **Development / Local:** Local Vite (`localhost:3000`) + Local Express (`localhost:5000`) + Dev Atlas database / Dev Supabase project.
- **Preview (Vercel):** Pull Request previews pointing to staging Render API (or dev API) with preview origins in `ALLOWED_ORIGINS`.
- **Production:** `main` branch deployed to Vercel (`www.<domain>`) and Render (`api.<domain>`), connected to Production MongoDB Atlas cluster and Production Supabase project.
