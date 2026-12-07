# Developer Profile: Jude

> **ROLE: Backend Engineer**  
> **Primary Focus:** Express API, Supabase JWT Authentication Verification, RBAC, Controllers & Services, Zod Validation, Security Middleware, and Backend Testing.

---

## References

- [Jude.md](file:///c:/Users/Meshack/Documents/lms/LMS/docs/developers/Jude.md)
- [Architecture.md](file:///c:/Users/Meshack/Documents/lms/LMS/docs/Architecture.md)
- [Security.md](file:///c:/Users/Meshack/Documents/lms/LMS/docs/Security.md)
- [Database.md](file:///c:/Users/Meshack/Documents/lms/LMS/docs/Database.md)
- [API.md](file:///c:/Users/Meshack/Documents/lms/LMS/docs/API.md)
- [Progress.md](file:///c:/Users/Meshack/Documents/lms/LMS/docs/Progress.md)

---

## Responsibilities

- **Express API Development:** Design and implement RESTful Express server endpoints, routing, error handling, and clean controller/service layering.
- **Supabase JWT Verification:** Verify Supabase Auth access tokens (`Authorization: Bearer <token>`) on protected API routes.
- **Role-Based Access Control (RBAC):** Enforce role checks (`learner`, `admin`) across protected endpoints.
- **Controllers & Services:** Separate HTTP transport handling (controllers) from domain business logic (services).
- **Zod Validation:** Validate request bodies, query params, and route params using strict Zod schemas.
- **Security Middleware:** Configure Helmet, CORS, rate limiting, and request sanitization middleware.
- **Backend Testing:** Write and run unit and integration tests for middleware, services, and API routes.

---

## Strict Boundaries & Constraints

- **Supabase Auth owns user credentials:** Do **not** introduce a separate password authentication system or unnecessary `bcrypt` implementation.
- **Database coordination:** Coordinate Mongoose model interfaces, field shapes, and query contracts with **Titus** (Database Engineer).
- **Task discipline:** Implement only tasks explicitly assigned to Jude; run backend tests and update documentation (`API.md`, `Security.md`, `Progress.md`, and this file) after each task.
- **Frontend & DevOps boundaries:** Do not modify React frontend UI components (owned by **Meshack**) or deployment/Docker infrastructure (owned by **Kagiso**) without coordination.

---

## Task Log

### Sprint 2 — Backend API & Auth Integration (Completed)

#### ✅ TASK-BE-001 — Express Server Bootstrap & Security Middleware
**Status:** Completed (2026-11-30)  
**Scope:** Initialized structured Express backend (`backend/server.ts`), `/api/health` endpoint, Helmet, CORS allowlist, global & mutation rate limiters (`backend/middleware/rateLimiters.ts`), and centralized error handler (`backend/middleware/errorHandler.ts`).

#### ✅ TASK-BE-002 — Supabase JWT Verification & RBAC Middleware
**Status:** Completed (2026-11-30)  
**Scope:** Implemented `requireAuth` (Supabase `auth.getUser(token)` verification) and `requireRole` (`learner`, `admin`) middleware in `backend/middleware/auth.ts`.

#### ✅ TASK-BE-003 — Zod Request Validation & Core LMS API Endpoints
**Status:** Completed (2026-11-30)  
**Scope:** Implemented `validate` middleware, Zod schemas (`backend/schemas/lms.schemas.ts`), services, controllers, and routes for `/api/me`, `/api/modules`, `/api/enrollments`, `/api/notes`, `/api/modules/:id/quiz-attempts`, `/api/certificates`, `/api/faqs`, `/api/sessions`, `/api/notifications`, and `/api/admin/*`, aligned with Titus's Mongoose models.

#### ✅ TASK-BE-004 — Backend Automated Test Suite
**Status:** Completed (2026-11-30)  
**Scope:** Added Vitest + Supertest unit and integration tests in `backend/tests/` (`auth.test.ts`, `errorHandler.test.ts`, `validate.test.ts`, `schemas.test.ts`, `routes.test.ts`) — 43/43 tests passing.

---

## Cross-Team Coordination

| Collaborator | Interface |
|--------------|-----------|
| **Titus** (Database) | Mongoose schemas, indexes, and model interfaces |
| **Meshack** (Frontend) | REST API request/response contracts matching `src/types/lms.ts` |
| **Kagiso** (DevOps) | Backend runtime scripts, environment variables, Render/Docker build & health checks |
