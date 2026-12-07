# INTERGRID IT LMS — API Specification

**Version:** 1.1.0  
**Date:** 2026-11-30  
**Owner:** Jude (Backend Engineer)  
**Status:** Implemented — Express API, Zod Validation, Supabase JWT Auth & RBAC

---

## 1. Architecture Pattern

```
Route → Middleware (Auth / RBAC / Zod Validation) → Controller → Service → Mongoose Model (Titus)
```

- **Runtime:** Node.js + Express + TypeScript
- **Validation:** Zod schemas for all request payloads and query/path parameters
- **Auth:** `Authorization: Bearer <Supabase JWT>` verified by auth middleware
- **Response Envelope:** Consistent JSON responses and centralized error mapping

---

## 2. Implemented Endpoint Groups

| Domain | Base Path | Auth / Role | Core Operations |
|--------|-----------|-------------|-----------------|
| Health | `/api/health` | Public | `GET /` — Liveness & MongoDB ping check |
| Profile / Auth Sync | `/api/me` | Authenticated | `GET /` (find/create user), `PATCH /` (`weeklyGoalHours`, `autoAdvanceChapters`, etc.) |
| Modules | `/api/modules` | Public list / Auth detail / Admin write | `GET /` (paginated, filtered), `GET /:id`, `PATCH /:id/status` (admin) |
| Enrollments | `/api/enrollments` | Authenticated | `GET /`, `POST /`, `PATCH /:id/complete-chapter`, `PATCH /:id/study-time`, `PATCH /:id/last-chapter` |
| Notes | `/api/notes` | Authenticated | `GET /`, `PUT /` (upsert private chapter notes) |
| Quizzes | `/api/modules/:id/quiz-attempts` | Authenticated | `GET /`, `POST /` (submit answers, score, auto-issue certificate on pass) |
| Certificates | `/api/certificates` | Auth / Admin for manual issue & templates | `GET /`, `POST /` (admin), `GET /templates` (admin), `POST /templates` (admin) |
| Support / FAQs | `/api/faqs` | Auth / Admin to publish | `GET /`, `POST /`, `PATCH /:id/answer` (admin) |
| Schedule & Notifications | `/api/sessions`, `/api/notifications` | Authenticated | `GET/POST/DELETE /api/sessions`, `GET /api/notifications`, `PATCH /read-all`, `PATCH /:id/read` |
| Admin Cohort Actions | `/api/admin/*` | `admin` role only | `GET /analytics`, `GET /cohorts`, `POST /enroll-student` |

---

## 3. Coordination Notes

- Request/response DTOs must remain compatible with frontend types in [lms.ts](file:///c:/Users/Meshack/Documents/lms/LMS/src/types/lms.ts) (Meshack).
- Mongoose model interfaces are coordinated with Titus ([Database.md](file:///c:/Users/Meshack/Documents/lms/LMS/docs/Database.md)).
