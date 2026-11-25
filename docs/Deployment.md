# INTERGRID IT LMS — Deployment Guide

**Version:** 1.0.0  
**Date:** 2026-11-25  
**Owner:** Kagiso (DevOps & Deployment Engineer)  
**Status:** Architecture Approved — Deployment Configs Pending

---

## 1. Target Hosting Topology

| Component | Platform | Owner Coordination |
|-----------|----------|--------------------|
| Frontend (Vite + React SPA) | **Vercel** | Build requirements coordinated with **Meshack** |
| Backend (Express API) | **Render** | Runtime, port, and `/api/health` coordinated with **Jude** |
| Database | **MongoDB Atlas** | Connection URI & network allowlisting coordinated with **Titus** |
| Auth Provider | **Supabase Auth** | Project URL & JWT verification config coordinated with **Jude** |
| CI/CD | **GitHub Actions** | Automated checks & deployment triggers |

---

## 2. Frontend Deployment (Vercel)

- **Root Directory:** `LMS/` (or configured workspace root)
- **Build Command:** `pnpm run build` (runs `vite build`, outputs to `dist/`)
- **Output Directory:** `dist`
- **SPA Routing:** Requires rewrite of non-asset routes to `/index.html` because the app uses `window.history.pushState` routing.
- **Public Env Vars:** Only `VITE_*` variables (e.g., `VITE_API_URL`, `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`).

---

## 3. Backend Deployment (Render)

- **Service Type:** Web Service (Node.js or Docker)
- **Health Check Path:** `/api/health`
- **Secret Env Vars (Render Dashboard only):**
  - `MONGODB_URI`
  - `SUPABASE_URL` / `SUPABASE_JWT_SECRET` (or JWKS endpoint)
  - `CORS_ORIGIN` (Vercel production/preview origin)
  - `GEMINI_API_KEY` (if server-side AI features are enabled)

---

## 4. CI/CD Pipeline (GitHub Actions — Planned)

1. Install dependencies
2. Run TypeScript check (`tsc --noEmit`)
3. Run frontend build (`vite build`)
4. Run backend & frontend test suites
5. Validate Docker image build
6. Deploy to Vercel / Render on approved branch merges
