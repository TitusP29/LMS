# INTERGRID IT LMS — Client Requirements Analysis

**Date:** 2026-12-09  
**Author:** Jude  
**Status:** Awaiting Client Confirmation on Functional Scope & DNS Values

---

## 1. Supplied Requirements Summary

Based on the project brief and existing codebase, the confirmed requirements in scope for this review are:

1. **REQ-01 — Full-Stack Integration Readiness:** Ensure the existing LMS frontend (`React` + `LMSContext`) and backend (`Express` + `MongoDB Atlas` + `Supabase Auth`) operate cohesively without breaking existing features or duplicating modules.
2. **REQ-02 — Vercel Frontend Hosting:** Deploy the Vite + React SPA to Vercel with SPA routing support and secure `VITE_*` environment configuration.
3. **REQ-03 — Render Backend Hosting:** Deploy the Express API to Render with `/api/health` monitoring, CORS allowlisting, and production start/build configuration.
4. **REQ-04 — MongoDB Atlas Persistence:** Connect the Render backend securely to MongoDB Atlas with proper network allowlisting, pooling, and index synchronization (no direct frontend-to-DB access).
5. **REQ-05 — Intergrid cPanel Domain & DNS Mapping:** Configure the client's Intergrid domain/subdomains (via cPanel Zone Editor) to point the primary web domain to Vercel and the API subdomain to Render with HTTPS/SSL.
6. **REQ-06 — Security & Documentation Alignment:** Enforce secrets hygiene (`.env.example` only, no committed `.env`), RBAC/JWT verification, and reconcile all project/AI documentation.

> **Note on Additional Functional Features:** No additional new LMS product features (e.g., payments, video streaming, SCORM, new user roles) were specified in the supplied brief. If the client has additional feature requirements, they must be added here before implementation.

---

## 2. Requirements Traceability Matrix

| ID | Requirement | Existing Functionality | Proposed Solution | Frontend Impact | Backend Impact | Database Impact | Security Impact | Testing Requirements | Status |
|----|-------------|----------------------|-------------------|-----------------|----------------|-----------------|-----------------|----------------------|--------|
| REQ-01 | Full-Stack FE↔BE Integration | Backend API & Mongoose models exist; Frontend uses `EMPTY_STATE` + `localStorage` | Wire `LMSContext` & `AuthFlow` to Supabase Auth + Express `/api/*` endpoints | Add API client & Supabase client; update `LMSContext.tsx` & `AuthFlow.tsx` | Verify DTO parity with `src/types/lms.ts` | None (existing 11 collections suffice) | Bearer JWT on protected calls; no secrets in `VITE_*` | FE unit/integration tests + API E2E smoke test | Pending Approval |
| REQ-02 | Vercel Frontend Deployment | `vite build` outputs `dist/`; custom `pushState` router | Add `vercel.json` SPA rewrite (`/(.*) -> /index.html`); configure Vercel env vars | Add `LMS/vercel.json` | None | None | Only `VITE_API_URL`, `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` exposed | Verify deep-link refresh & production build | Pending Approval |
| REQ-03 | Render Backend Deployment | `backend/server.ts` has `/api/health` and `ALLOWED_ORIGINS` CORS | Add `start` / `build:backend` scripts; fix `ensureIndexes.ts` imports; configure Render Web Service | None | `package.json` scripts + `ensureIndexes.ts` import fix | None | Secrets in Render dashboard; `NODE_ENV=production` | `GET /api/health` 200 OK; CORS preflight check | Pending Approval |
| REQ-04 | MongoDB Atlas Configuration | `backend/config/db.ts` connects via `MONGODB_URI` with pooling | Configure Atlas production cluster, DB user, and Render outbound IP allowlisting | None | None | Indexes ensured at startup; optional seed script | Least-privilege Atlas DB user; no `0.0.0.0/0` in prod unless justified | `/api/health` reports `database.connected: true` | Pending Approval |
| REQ-05 | Intergrid cPanel DNS & SSL | Not yet configured | Map `www` / root domain to Vercel and `api` subdomain to Render via cPanel Zone Editor using exact dashboard DNS values | Update `VITE_API_URL` to `https://api.<domain>` | Update `ALLOWED_ORIGINS` to `https://www.<domain>,https://<domain>` | None | HTTPS/TLS enforced on both Vercel and Render; HSTS via Helmet | `dig`/DNS propagation check + SSL & CORS verification | Pending Client DNS Info |
| REQ-06 | Security & Docs Alignment | Docs out of sync with code; `.env.example` incomplete | Update `.env.example` with placeholders; reconcile `docs/*.md` | None | None | Document schema/ERD (`erd.md`, `database-*.md`) | Audit secrets, rate limits, CORS, Helmet, Zod | Checklist verification | In Progress (Docs) |

---

## 3. Questions Requiring Client Clarification

1. **Custom Domain Name:** What is the exact registered Intergrid domain name (e.g., `intergrid.co.za` or another domain) and preferred canonical URL (`www.` vs apex)?
2. **Additional Functional Requirements:** Are there any new LMS user features required beyond completing the existing curriculum, notes, quizzes, certificates, FAQs, sessions, notifications, and admin workflows?
3. **Initial Curriculum / Admin Account:** Should the production MongoDB Atlas database be seeded with initial modules/templates via a controlled script, and who will be provisioned as the initial `admin` user in Supabase Auth?
4. **Gemini AI Features (`@google/genai`):** `@google/genai` is in `package.json` and `GEMINI_API_KEY` is in `.env.example`, but no AI feature is implemented in `src/` or `backend/`. Should AI features be deferred, removed, or scoped for a future sprint?
5. **Render Plan / Static Outbound IPs:** Will Render run on a paid tier with static outbound IPs (for strict MongoDB Atlas IP allowlisting) or a tier with dynamic IPs?
