# INTERGRID IT LMS — API Specification

**Version:** 1.0.0  
**Date:** 2026-11-25  
**Owner:** Jude (Backend Engineer)  
**Status:** Architecture Approved — Express API Implementation Pending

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

## 2. Planned Endpoint Groups

| Domain | Base Path | Auth / Role | Core Operations |
|--------|-----------|-------------|-----------------|
| Health | `/api/health` | Public | Liveness & DB connectivity check |
| Profile / Auth Sync | `/api/me` | Authenticated | Fetch/update current user profile (`weeklyGoalHours`, `autoAdvanceChapters`, etc.) |
| Modules | `/api/modules` | Auth / Admin for writes | List published modules, fetch module details, admin status & study material updates |
| Enrollments | `/api/enrollments` | Authenticated | Enroll in module, mark chapter complete, log study time, update last accessed chapter |
| Notes | `/api/notes` | Authenticated | List and upsert private chapter notes |
| Quizzes | `/api/modules/:id/quiz-attempts` | Authenticated | Submit quiz answers, calculate score, unlock certificate on completion |
| Certificates | `/api/certificates` | Auth / Admin for manual issue | List earned certificates, manual issuance, template management |
| Support / FAQs | `/api/faqs` | Auth / Admin to publish | Submit learner question, admin answer & publish |
| Schedule & Notifications | `/api/sessions`, `/api/notifications` | Authenticated | Manage scheduled study sessions, mark notifications read |
| Admin Cohort Actions | `/api/admin/*` | `admin` role only | Enroll student into cohort/module, admin analytics |

---

## 3. Coordination Notes

- Request/response DTOs must remain compatible with frontend types in [lms.ts](file:///c:/Users/Meshack/Documents/lms/LMS/src/types/lms.ts) (Meshack).
- Mongoose model interfaces are coordinated with Titus ([Database.md](file:///c:/Users/Meshack/Documents/lms/LMS/docs/Database.md)).
