# INTERGRID IT LMS — Architecture Audit Report

**Audit Date:** 2026-12-09  
**Auditor:** Jude (Senior Software Architect / Backend Engineer / DevOps Architect)  
**Scope:** Read-only audit of `LMS/` codebase, database models, API, security, deployment readiness, and documentation.

---

## 1. Existing Architecture Overview

The repository contains a full-stack TypeScript application under `LMS/` with a React 19 + Vite 8 + Tailwind CSS 4 frontend (`src/`) and an Express 4 + Mongoose 9 + Zod 4 backend (`backend/`), plus Supabase Auth integration on the backend.

- **Frontend (`LMS/src/`):** Single-Page Application (SPA) using a custom `window.history.pushState` router in `src/App.tsx` and `src/store/LMSContext.tsx` (no React Router). Styled with Tailwind CSS v4 (`@tailwindcss/vite`) using monochrome Swiss tokens (`#09090B` on `#FAFAFA`).
- **Backend (`LMS/backend/`):** Layered Express REST API (`routes/` → `middleware/` → `controllers/` → `services/` → `models/`) with Helmet, CORS allowlist, `express-rate-limit`, Zod request validation, centralized error handling, and Supabase JWT verification.
- **Database (`LMS/backend/models/`):** MongoDB Atlas via Mongoose (`maxPoolSize: 20`, `minPoolSize: 2`) with 11 collections and explicit index synchronization in `backend/database/ensureIndexes.ts`.
- **Authentication:** Supabase Auth (`@supabase/supabase-js`) is verified server-side in `backend/middleware/auth.ts` (`supabase.auth.getUser(token)`), with roles (`learner`, `admin`) read from `app_metadata.role` or `user_metadata.role`.

> **Critical Gap:** While the backend API and Mongoose models are implemented, **the frontend (`src/store/LMSContext.tsx`) is not yet wired to the backend API or Supabase Auth**. `SEED_STATE` was removed in `src/data/seedData.ts`, leaving `LMSContext.tsx` initialized to `EMPTY_STATE` with `localStorage` persistence only and zero `fetch()` or `@supabase/supabase-js` calls.

---

## 2. Existing Application Modules

### 2.1 Frontend (`LMS/src/components/`)
Already organized into feature folders:
- `landing/`: `LandingPage.tsx`, `LandingHeroCarousel.tsx`
- `auth/`: `AuthFlow.tsx`
- `layout/`: `TopSearchHeader.tsx`
- `learner/`: `LearnerHome.tsx`, `LearnerProfile.tsx`, `CatalogGrid.tsx`, `MyLearningView.tsx`
- `study/`: `ModuleStudyPlayer.tsx`, `ModuleQuizEngine.tsx`, `ChapterNotesEditor.tsx`, `CertificateModal.tsx`
- `admin/`: `AdminDashboard.tsx`
- `shared/`: `BrandMark.tsx`, `GlassDashboardPreview.tsx`

### 2.2 Backend (`LMS/backend/`)
- **Config & Bootstrap:** `server.ts`, `config/db.ts`, `database/ensureIndexes.ts`, `seed/seedDatabase.ts`
- **Middleware:** `auth.ts` (`requireAuth`, `requireRole`), `validate.ts`, `rateLimiters.ts` (`globalLimiter`, `mutationLimiter`), `errorHandler.ts`
- **Routes / Controllers / Services:**
  - `/api/health` (`health.routes.ts`, `health.controller.ts`)
  - `/api/me` (`me.routes.ts`, `me.controller.ts`, `user.service.ts`)
  - `/api/modules` (`modules.routes.ts`, `module.controller.ts`, `module.service.ts`)
  - `/api/enrollments` (`enrollments.routes.ts`, `enrollment.controller.ts`, `enrollment.service.ts`)
  - `/api/notes` (`notes.routes.ts`, `note.controller.ts`, `note.service.ts`)
  - `/api/modules/:id/quiz-attempts` (`quiz.routes.ts`, `quiz.controller.ts`, `quiz.service.ts`)
  - `/api/certificates` (`certificates.routes.ts`)
  - `/api/faqs` (`faqs.routes.ts`, `faq.controller.ts`, `faq.service.ts`)
  - `/api/sessions` (`sessions.routes.ts`, `session.controller.ts`, `session.service.ts`)
  - `/api/notifications` (`notifications.routes.ts`)
  - `/api/admin` (`admin.routes.ts`, `admin.controller.ts`, `admin.service.ts`)
- **Tests (`LMS/backend/tests/`):** 5 Vitest + Supertest suites (`auth.test.ts`, `errorHandler.test.ts`, `routes.test.ts`, `schemas.test.ts`, `validate.test.ts`) using mocked `db.js` and `@supabase/supabase-js`.

---

## 3. Existing Database Structure (MongoDB / Mongoose)

11 collections defined in `LMS/backend/models/`:
1. `users` (`User.model.ts`)
2. `modules` (`Module.model.ts`) — embeds `chapters[]`, `quiz[]`, `additionalMaterials[]`
3. `enrollments` (`Enrollment.model.ts`)
4. `chapter_notes` (`ChapterNote.model.ts`)
5. `quiz_attempts` (`QuizAttempt.model.ts`)
6. `certificates` (`Certificate.model.ts`)
7. `certificate_templates` (`CertificateTemplate.model.ts`)
8. `cohorts` (`Cohort.model.ts`)
9. `faqs` (`Faq.model.ts`)
10. `scheduled_sessions` (`ScheduledSession.model.ts`)
11. `notifications` (`Notification.model.ts`)

---

## 4. Existing Infrastructure & Deployment Configuration

- **Current:** No `vercel.json`, `render.yaml`, `Dockerfile`, `.dockerignore`, or `.github/workflows/` exist in the repository yet.
- **Environment:** `.env.example` only contains `GEMINI_API_KEY` and `APP_URL` (AI Studio defaults).
- **Scripts (`package.json`):** `dev`, `dev:backend`, `build` (`vite build`), `preview`, `clean`, `lint` (`tsc --noEmit`), `test:backend` (`vitest run backend/tests`). Missing production backend `build:backend` / `start` scripts.
- **Local Verification Note:** `node_modules/` is not installed in `LMS/` at audit time, so `tsc --noEmit`, `vite build`, and `vitest` were not executed during this read-only audit.

---

## 5. Documentation Discrepancies Found

| Area | Documented Claim | Actual Codebase Evidence |
|------|------------------|--------------------------|
| Architecture status (`docs/Architecture.md`) | Lists Backend, Auth, Database as "Planned" and `src/components/` as flat | Backend (`backend/`), Auth (`middleware/auth.ts`), and 11 Mongoose models are implemented; `src/components/` is already feature-foldered |
| Database schema (`docs/Database.md`) | Uses `supabaseUserId` on `users`; collection names `chapternotes`, `quizattempts`, `certificatetemplates`, `scheduledsessions` | `User.model.ts` uses `externalId` (and retains unused `passwordHash`); collections are `chapter_notes`, `quiz_attempts`, `certificate_templates`, `scheduled_sessions` |
| Deployment env vars (`docs/Deployment.md`) | Lists `CORS_ORIGIN`, `SUPABASE_JWT_SECRET` | `backend/server.ts` reads `ALLOWED_ORIGINS`; `backend/middleware/auth.ts` reads `SUPABASE_URL` and `SUPABASE_ANON_KEY` |
| Frontend data flow (`docs/Progress.md`, `seedData.ts`) | States state is served by backend API | `LMSContext.tsx` uses `EMPTY_STATE` + `localStorage` with zero API or Supabase calls |
| Backend TypeScript imports (`ensureIndexes.ts`) | N/A | `backend/database/ensureIndexes.ts` imports models with `.ts` extensions, whereas `backend/server.ts` and `services/*.ts` use `.js` extensions |

---

## 6. Architectural Limitations & Technical Risks

1. **Disconnected Frontend & Backend (Critical):** Users cannot sign in, sign up, or load modules in the browser because `LMSContext.tsx` has `EMPTY_STATE` and no API/Supabase client.
2. **No Production Backend Build/Start Script:** `package.json` only has `dev:backend` (`nodemon` + `tsx`); Render needs a deterministic production start command (and compiled JS or `tsx` runtime).
3. **Missing SPA Rewrite Config for Vercel:** Custom `pushState` routing (`/dashboard`, `/module/:id`, `/admin`) will return 404 on direct refresh on Vercel without `vercel.json` rewrites to `/index.html`.
4. **Backend-per-Request Auth Latency:** `requireAuth` calls `supabase.auth.getUser(token)` over HTTPS on every authenticated request; acceptable at low-to-medium traffic, but worth monitoring under load.
5. **Large Frontend Components & Bundle:** `ModuleStudyPlayer.tsx` (~1,501 lines) and `AdminDashboard.tsx` (~1,505 lines) are not yet lazy-loaded, and `vite build` previously warned about >500 kB chunk size.
6. **External File/Media Storage:** `StudyResource.urlOrContent` stores URLs/strings in MongoDB; no object storage (S3/Supabase Storage) is configured if binary file uploads are required later.
7. **Unused `@google/genai` Dependency:** Listed in `package.json` and `.env.example`, not currently referenced in `src/` or `backend/`.

---

## 7. Areas Requiring Changes for Client Requirements & Production Readiness

1. **Wire Frontend to Supabase Auth & Express API** (`src/lib/supabase.ts`, `src/lib/api.ts`, `src/store/LMSContext.tsx`, `src/components/auth/AuthFlow.tsx`) — *pending approval*.
2. **Deployment & Hosting Configuration:** Add `vercel.json`, Render build/start scripts in `package.json`, update `.env.example`, and document Intergrid cPanel DNS setup for Vercel + Render + MongoDB Atlas.
3. **Fix `ensureIndexes.ts` Import Extensions:** Align `.ts` vs `.js` imports for clean `tsc` / Node production builds.
4. **Reconcile Documentation:** Update `Architecture.md`, `Database.md`, `Deployment.md`, `Security.md`, `Progress.md`, and add `erd.md`, `database-changes.md`, `database-migrations.md`, `testing.md`, `infrastructure.md`, `roadmap.md`.
5. **Clarify Any Additional Client Feature Requirements:** Confirm with the client whether any new LMS functional features (beyond hosting/deployment and completing the FE-BE integration) are requested.
