# INTERGRID IT LMS — Testing Strategy & Verification Plan

**Date:** 2026-12-09  
**Owner:** Jude / QA  
**Status:** Strategy Defined (Local `node_modules` not installed during audit; tests not executed in this session)

---

## 1. Current Test Inventory

- **Backend (`LMS/backend/tests/`):** Vitest + Supertest (`npm run test:backend`)
  - `auth.test.ts` — `requireAuth` & `requireRole` middleware tests (mocked Supabase)
  - `errorHandler.test.ts` — Zod `422`, CORS `403`, production `500` masking
  - `validate.test.ts` — Zod middleware validation
  - `schemas.test.ts` — DTO schema validation
  - `routes.test.ts` — Supertest route checks (mocked `db.js` and `@supabase/supabase-js`)
- **Frontend (`LMS/src/`):** No Vitest/RTL test runner configured yet (`package.json` has `lint` (`tsc --noEmit`) and `build` (`vite build`)).

---

## 2. Required Test Coverage Before Production Launch

### 2.1 Unit Testing
- **Backend:** Services (`user.service`, `enrollment.service`, `quiz.service`, `admin.service`), scoring/certificate auto-issuance logic, Zod schemas, `requireAuth`/`requireRole`.
- **Frontend:** `src/utils/formatters.ts`, `src/lib/api.ts` error/token handling, custom hooks (`useEnrollmentStats`, `useModuleProgress`).

### 2.2 Integration Testing
- **FE ↔ BE API:** `LMSContext` / `api.ts` against Express endpoints with valid/expired/missing Supabase JWTs.
- **BE ↔ MongoDB Atlas:** Real Mongoose CRUD, unique index enforcement (`{ userId, moduleId }`, `credentialId`), and `/api/health` ping against a staging Atlas database.
- **RBAC:** Verify `learner` receives `403` on `/api/admin/*`, `PATCH /api/modules/:id/status`, `POST /api/certificates`, and `PATCH /api/faqs/:id/answer`.

### 2.3 End-to-End (E2E) User Journeys
1. **Learner Journey:** Sign up → Sign in → Browse `/catalog` → Enroll in module → Complete chapters → Save chapter note → Pass quiz → Verify auto-issued certificate on `/certificates`.
2. **Admin Journey:** Sign in as `admin` → Publish/archive module → Enroll student into cohort → Answer & publish FAQ → Issue manual certificate.
3. **SPA Routing:** Direct browser refresh on `/dashboard`, `/module/:id`, and `/admin` returns `200 OK` (via `vercel.json` rewrite).

### 2.4 Post-Deployment Verification Checklist
- [ ] Frontend loads over HTTPS on `https://www.<domain>` and root redirects cleanly.
- [ ] `GET https://api.<domain>/api/health` returns `200 OK` with `database.connected: true`.
- [ ] CORS preflight (`OPTIONS`) succeeds from production Vercel origin and rejects unauthorized origins.
- [ ] Supabase Auth sign-in/sign-up works in production and `/api/me` creates/fetches the MongoDB user profile.
- [ ] DNS (`A`, `CNAME`) and TLS certificates resolve without warnings (`dig`, `curl -I`).
