# INTERGRID IT LMS — Database Architecture

**Version:** 1.1.0  
**Date:** 2026-12-09  
**Owner:** Titus (Database Engineer) · **API Coordination:** Jude (Backend Engineer)  
**Status:** Implemented in `LMS/backend/models/` (11 Mongoose models + `ensureIndexes.ts`); Frontend API wiring pending

---

## 1. Database Platform

- **Engine:** MongoDB Atlas
- **ODM:** Mongoose 9.13.1 (TypeScript), connection pooling `maxPoolSize: 20`, `minPoolSize: 2` (`backend/config/db.ts`)
- **Migration Strategy:** Controlled, idempotent migration and seed scripts only (`docs/database-migrations.md`); no ad-hoc manual production mutations.

---

## 2. Core Domain Collections (Aligned with `backend/models/*.model.ts`)

| Collection | Purpose | Key Relationships / Fields |
|------------|---------|---------------------------|
| `users` | Learner/admin profile metadata | `externalId` (Supabase UID, unique sparse), `email` (unique), `role`, `cohortId`, `weeklyGoalHours`, `emailDigestEnabled`, `autoAdvanceChapters` |
| `modules` | Engineering courses & chapters | `code` (unique), `category`, `difficulty`, `status`, embedded `chapters[]`, `quiz[]`, `additionalMaterials[]` |
| `enrollments` | User course enrollment & progress | `userId`, `moduleId`, `cohortId`, `completedChapterIds[]`, `timeSpentMinutes`, `lastAccessedChapterId` |
| `chapter_notes` | Private per-user chapter notes | `userId`, `moduleId`, `chapterId`, `content`, `updatedAtISO` |
| `quiz_attempts` | Quiz submission records | `userId`, `moduleId`, `scorePercent`, `passed`, `selectedAnswers`, `attemptedAt` |
| `certificates` | Issued attendance credentials | `credentialId` (unique), `userId`, `moduleId`, `templateName`, `issuedAt`, `issuedBy` |
| `certificate_templates` | Certificate design templates | `name` (unique), `issuerTitle`, `sealCode` |
| `cohorts` | Cohort tracks & schedules | `name`, `track`, `startDate`, `status` |
| `faqs` | Learner Q&A & published answers | `authorId`, `moduleTitle`, `status` (`Pending` \| `Published`) |
| `scheduled_sessions` | Learner study calendar events | `userId`, `moduleId`, `dateISO`, `kind` |
| `notifications` | In-app notifications | `userId`, `read`, `targetRoute` |

---

## 3. Implemented Indexes & Integrity Rules (`backend/database/ensureIndexes.ts`)

- `users`: unique sparse index on `externalId`, unique index on `email`, indexes on `role`, `cohortId`
- `modules`: unique index on `code`; compound index `{ status: 1, category: 1 }`; text index on `title`, `description`, `chapters.title`
- `enrollments`: unique compound index `{ userId: 1, moduleId: 1 }`; compound index `{ cohortId: 1, moduleId: 1 }`
- `chapter_notes`: unique compound index `{ userId: 1, moduleId: 1, chapterId: 1 }`; text index on `content`
- `quiz_attempts`: compound index `{ userId: 1, moduleId: 1, attemptedAt: -1 }`
- `certificates`: unique index on `credentialId`; unique compound index `{ userId: 1, moduleId: 1 }`
- `notifications`: compound index `{ userId: 1, read: 1, createdAt: -1 }`

> **Authentication Constraint:** Do not store user passwords in MongoDB. Supabase Auth owns credentials; MongoDB stores `externalId` (Supabase UID) and application profile fields. (Legacy `passwordHash` on `User.model.ts` is unused and scheduled for cleanup.)
