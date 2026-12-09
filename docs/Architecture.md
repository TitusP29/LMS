# INTERGRID IT LMS — Architecture Document

**Version:** 1.0.0  
**Date:** 2026-11-25  
**Author:** Meshack (Frontend Architect)  
**Status:** Active

---

## 1. Project Overview

**Intergrid IT LMS** is an enterprise-grade IT Learning Management System for engineering professionals. It features:

- Monochrome Swiss minimalism design system
- Structured engineering learning modules (Cloud & DevOps, Systems Engineering, Cybersecurity, Data Architecture)
- Chapter-based content with key takeaways and study resources
- Chapter notes editor (private, per-user)
- Module quiz engine with pass/fail scoring
- Verifiable attendance certificates (auto-issued on module completion)
- Admin dashboard for curriculum management, enrollment, and certificate issuance
- Learner dashboard with progress tracking, streaks, and scheduled study sessions
- Global search across the catalog
- Notification system

---

## 2. Technology Stack

| Layer | Technology | Version / Status |
|-------|-----------|------------------|
| UI Framework | React | 19.x (Implemented) |
| Language | TypeScript | 7.x (Implemented) |
| Build Tool | Vite | 8.x (Implemented) |
| Styling | Tailwind CSS | 4.x (Implemented) |
| Icons | Lucide React | 0.546+ (Implemented) |
| Animation | Motion | 12.x (Implemented) |
| AI Integration | @google/genai | 2.x (Dependency installed; not yet wired) |
| Backend API | Express + Zod + Security Middleware | Implemented (`backend/`) — see `docs/API.md` |
| Authentication | Supabase Auth (JWT verification) | Implemented on Backend (`backend/middleware/auth.ts`); Frontend wiring pending |
| Database | MongoDB Atlas + Mongoose | Implemented (`backend/models/`) — see `docs/Database.md` & `docs/erd.md` |
| DevOps & Hosting | Vercel (FE), Render (BE), MongoDB Atlas, Intergrid DNS | Architecture Approved — see `docs/Deployment.md` |
| Package Manager | npm / pnpm | Active |

---

## 3. Frontend Architecture

### 3.1 Application Entry

```
index.html
└── src/main.tsx          → React root mount
    └── src/App.tsx       → LMSProvider + AppRouter
```

### 3.2 Routing

The application uses a **custom SPA router** implemented in `App.tsx` via `window.history.pushState` and a `navigate()` function provided by `LMSContext`. There is **no React Router** dependency.

**Route map:**

| Path | Component |
|------|-----------|
| `/` | `LandingPage` |
| `/signup` | `AuthFlow (mode=signup)` |
| `/signin` | `AuthFlow (mode=signin)` |
| `/dashboard` | `LearnerHome` (authenticated) |
| `/catalog` | `CatalogGrid` (authenticated) |
| `/my-learning` | `MyLearningView` (authenticated) |
| `/notes` | `PrivateNotesIndex` from `ChapterNotesEditor` (authenticated) |
| `/certificates` | `CertificatesGallery` from `CertificateModal` (authenticated) |
| `/profile` | `LearnerProfile` (authenticated) |
| `/module/:id` | `ModuleStudyPlayer` (authenticated) |
| `/admin` | `AdminDashboard` (admin role only) |

Route guards are enforced in `AppRouter` via `useEffect` — unauthenticated users on protected routes are redirected to `/signin`.

### 3.3 State Management

**Pattern:** React Context + `useState` + `localStorage` persistence  
**File:** `src/store/LMSContext.tsx`

```
LMSProvider (wraps entire app)
├── state: LMSState (hydrated from localStorage or SEED_STATE)
├── route: string (current pathname)
├── navigate(to: string): void
├── currentUser: User | null
├── globalSearchQuery: string
└── [all action methods...]
```

**Persistence:** State is serialized to `localStorage` under key `intergrid_lms_state_v1` on every change. On reload, it's rehydrated; falls back to `SEED_STATE` on parse failure.

### 3.4 Directory Structure

**Current (flat, imported):**
```
src/
├── App.tsx
├── main.tsx
├── index.css
├── assets/
│   └── images/           (hero images, avatar)
├── components/           ← All components flat (needs restructuring)
│   ├── AdminDashboard.tsx
│   ├── AuthFlow.tsx
│   ├── BrandMark.tsx
│   ├── CatalogGrid.tsx
│   ├── CertificateModal.tsx
│   ├── ChapterNotesEditor.tsx
│   ├── GlassDashboardPreview.tsx
│   ├── LandingHeroCarousel.tsx
│   ├── LandingPage.tsx
│   ├── LearnerHome.tsx
│   ├── LearnerProfile.tsx
│   ├── ModuleQuizEngine.tsx
│   ├── ModuleStudyPlayer.tsx
│   ├── MyLearningView.tsx
│   └── TopSearchHeader.tsx
├── data/
│   └── seedData.ts
├── store/
│   └── LMSContext.tsx
├── types/
│   └── lms.ts
└── utils/
    └── formatters.ts
```

**Target (feature-based, Meshack's restructuring task):**
```
src/
├── App.tsx
├── main.tsx
├── index.css
├── assets/
│   └── images/
├── components/
│   ├── shared/           ← Reusable primitives
│   │   ├── BrandMark.tsx
│   │   └── GlassDashboardPreview.tsx
│   ├── landing/          ← Public marketing pages
│   │   ├── LandingPage.tsx
│   │   └── LandingHeroCarousel.tsx
│   ├── auth/             ← Authentication flows
│   │   └── AuthFlow.tsx
│   ├── layout/           ← Global layout scaffolding
│   │   └── TopSearchHeader.tsx
│   ├── learner/          ← Learner-facing pages
│   │   ├── LearnerHome.tsx
│   │   ├── LearnerProfile.tsx
│   │   ├── CatalogGrid.tsx
│   │   └── MyLearningView.tsx
│   ├── study/            ← Module study experience
│   │   ├── ModuleStudyPlayer.tsx
│   │   ├── ModuleQuizEngine.tsx
│   │   ├── ChapterNotesEditor.tsx
│   │   └── CertificateModal.tsx
│   └── admin/            ← Admin-only pages
│       └── AdminDashboard.tsx
├── data/
│   └── seedData.ts
├── hooks/                ← Custom React hooks (new)
├── store/
│   └── LMSContext.tsx
├── types/
│   └── lms.ts
└── utils/
    └── formatters.ts
```

### 3.5 Data Flow

```
seedData.ts (seed state)
     ↓
LMSContext (state + actions)
     ↓
Components (via useLMS() hook)
     ↓
localStorage (persistence)
```

### 3.6 Design System

**Colour palette (monochrome Swiss):**
- Foreground: `#09090B`
- Background: `#FAFAFA`
- Border: `#E4E4E7`
- Muted text: `#71717A`
- Accent: `#09090B` (inverted buttons)

**Typography:**
- Display (headings): Plus Jakarta Sans
- Body: DM Sans
- Code: JetBrains Mono

**Utilities:**
- `.glass-light` — frosted glass on light background
- `.glass-dark` — frosted glass on dark background

---

## 4. Build Configuration

### Vite
- Entry: `index.html` → `src/main.tsx`
- Plugins: `@vitejs/plugin-react`, `@tailwindcss/vite`
- Path alias: `@` → project root
- Custom plugin: copies `src/assets/` into `dist/src/assets/` on build (for runtime asset URLs)
- HMR: disabled in AI Studio environments (`DISABLE_HMR=true`)

### TypeScript
- Target: ES2022
- Module resolution: bundler
- JSX: react-jsx
- `noEmit: true` (type-check only via `tsc --noEmit`)
- `allowImportingTsExtensions: true`

---

## 5. Architectural Decisions

| Decision | Rationale |
|----------|-----------|
| Custom SPA router over React Router | Minimal dependency footprint; app is self-contained |
| React Context over Redux/Zustand | App state is single-user, single-session; no complex async needed |
| localStorage persistence | No backend yet; enables state retention across page reloads |
| Tailwind CSS v4 | Zero-config purging, `@theme` tokens, integrated with Vite |
| Flat `components/` → feature-based folders | Improves discoverability, enforces separation of concerns at scale |
| Seed data in TypeScript | Enables type-safe mock data, easy to remove when backend connects |

---

## 6. Target Full-Stack & Operational Architecture

- **Backend & Auth (`docs/API.md`, `docs/Security.md` — Jude):** Express REST API (`Controller → Service → Model`) with Zod request validation, Helmet/CORS/rate-limiting middleware, Supabase JWT verification, and RBAC (`learner`, `admin`). Supabase Auth owns user credentials.
- **Database (`docs/Database.md` — Titus):** MongoDB Atlas with Mongoose schemas, compound/unique indexes, controlled migration scripts, and seed scripts aligned with `src/types/lms.ts`.
- **DevOps & Deployment (`docs/Deployment.md`, `docs/Docker.md` — Kagiso):** Docker containerisation, Vercel for Vite SPA frontend, Render for Express backend, and GitHub Actions CI/CD.
- **Frontend Enhancements (Meshack):** Custom hooks layer (`src/hooks/`), Vitest + React Testing Library unit tests, and Vite route-level lazy loading (`AdminDashboard`, `ModuleStudyPlayer`).

---

## 7. Constraints

- Do not modify `src/store/LMSContext.tsx` data model without updating `src/types/lms.ts`.
- Do not add backend routes or Express logic without backend developer approval.
- Tailwind class names must not be string-interpolated dynamically (purge safety).
- All imports must resolve — no broken import paths after restructuring.
