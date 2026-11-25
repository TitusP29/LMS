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

### Sprint 2 — Backend API & Auth Integration (Planned)

#### 🔲 TASK-BE-001 — Express Server Bootstrap & Security Middleware
**Status:** Pending  
**Scope:** Initialize structured Express backend entry point, health check endpoint, Helmet, CORS, rate limiting, and centralized error handler.

#### 🔲 TASK-BE-002 — Supabase JWT Verification & RBAC Middleware
**Status:** Pending  
**Scope:** Implement JWT verification middleware using Supabase Auth keys/JWKS and role guard middleware (`learner`, `admin`).

#### 🔲 TASK-BE-003 — Zod Request Validation & Core LMS API Endpoints
**Status:** Pending  
**Scope:** Implement controllers, services, and Zod schemas for modules, enrollments, chapter progress, notes, quizzes, certificates, FAQs, and admin actions, coordinated with Titus's Mongoose models.

#### 🔲 TASK-BE-004 — Backend Automated Test Suite
**Status:** Pending  
**Scope:** Add integration and unit tests covering auth verification, RBAC, Zod validation, and core LMS service flows.

---

## Cross-Team Coordination

| Collaborator | Interface |
|--------------|-----------|
| **Titus** (Database) | Mongoose schemas, indexes, and model interfaces |
| **Meshack** (Frontend) | REST API request/response contracts matching `src/types/lms.ts` |
| **Kagiso** (DevOps) | Backend runtime scripts, environment variables, Render/Docker build & health checks |
