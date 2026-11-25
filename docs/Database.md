# INTERGRID IT LMS — Database Architecture

**Version:** 1.0.0  
**Date:** 2026-11-25  
**Owner:** Titus (Database Engineer) · **API Coordination:** Jude (Backend Engineer)  
**Status:** Architecture Approved — MongoDB Atlas / Mongoose Implementation Pending (currently frontend uses `src/data/seedData.ts` + `localStorage`)

---

## 1. Database Platform

- **Engine:** MongoDB Atlas
- **ODM:** Mongoose (TypeScript)
- **Migration Strategy:** Controlled, idempotent migration and seed scripts only; no ad-hoc manual production mutations.

---

## 2. Core Domain Collections (Aligned with `src/types/lms.ts`)

| Collection | Purpose | Key Relationships / Fields |
|------------|---------|---------------------------|
| `users` | Learner/admin profile metadata | `supabaseUserId` (unique), `email`, `role`, `cohortId`, `weeklyGoalHours`, `emailDigestEnabled`, `autoAdvanceChapters` |
| `modules` | Engineering courses & chapters | `code` (unique), `category`, `difficulty`, `status`, embedded `chapters[]`, `quiz[]`, `additionalMaterials[]` |
| `enrollments` | User course enrollment & progress | `userId`, `moduleId`, `cohortId`, `completedChapterIds[]`, `timeSpentMinutes`, `lastAccessedChapterId` |
| `chapternotes` | Private per-user chapter notes | `userId`, `moduleId`, `chapterId`, `content`, `updatedAt` |
| `quizattempts` | Quiz submission records | `userId`, `moduleId`, `scorePercent`, `passed`, `selectedAnswers`, `attemptedAt` |
| `certificates` | Issued attendance credentials | `credentialId` (unique), `userId`, `moduleId`, `templateName`, `issuedAt`, `issuedBy` |
| `certificatetemplates` | Certificate design templates | `name`, `issuerTitle`, `sealCode` |
| `cohorts` | Cohort tracks & schedules | `name`, `track`, `startDate`, `status` |
| `faqs` | Learner Q&A & published answers | `authorId`, `moduleTitle`, `status` (`Pending` \| `Published`) |
| `scheduledsessions` | Learner study calendar events | `userId`, `moduleId`, `dateISO`, `kind` |
| `notifications` | In-app notifications | `userId`, `read`, `targetRoute` |

---

## 3. Planned Indexes & Integrity Rules

- `users`: unique index on `supabaseUserId` and `email`
- `modules`: unique index on `code`; index on `status`, `category`
- `enrollments`: unique compound index on `{ userId: 1, moduleId: 1 }`
- `chapternotes`: unique compound index on `{ userId: 1, moduleId: 1, chapterId: 1 }`
- `certificates`: unique index on `credentialId`; index on `{ userId: 1, moduleId: 1 }`
- `notifications`: index on `{ userId: 1, read: 1, createdAt: -1 }`

> **Authentication Constraint:** Do not store user passwords in MongoDB. Supabase Auth owns credentials; MongoDB stores `supabaseUserId` and application profile fields.
