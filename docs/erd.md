# INTERGRID IT LMS — MongoDB Collection Relationship Diagram (ERD)

**Date:** 2026-12-09  
**Database:** MongoDB Atlas (Document-Oriented NoSQL via Mongoose 9.13.1)  
**Source of Truth:** `LMS/backend/models/*.model.ts`

---

## 1. Collection Ownership & Reference Diagram

```mermaid
erDiagram
    cohorts ||--o{ users : "cohortId (optional ref)"
    cohorts ||--o{ enrollments : "cohortId (optional ref)"

    users ||--o{ enrollments : "userId"
    modules ||--o{ enrollments : "moduleId"

    users ||--o{ chapter_notes : "userId"
    modules ||--o{ chapter_notes : "moduleId"

    users ||--o{ quiz_attempts : "userId"
    modules ||--o{ quiz_attempts : "moduleId"

    users ||--o{ certificates : "userId"
    modules ||--o{ certificates : "moduleId"

    users ||--o{ faqs : "authorId"

    users ||--o{ scheduled_sessions : "userId"
    modules ||--o{ scheduled_sessions : "moduleId"

    users ||--o{ notifications : "userId"

    modules ||--|{ embedded_chapters : "embeds chapters[]"
    modules ||--|{ embedded_quiz : "embeds quiz[]"
    modules ||--|{ embedded_materials : "embeds additionalMaterials[]"
    embedded_chapters ||--o{ embedded_chapter_materials : "embeds studyMaterials[]"
```

---

## 2. Existing Collections Overview (11 Collections)

| Collection | Model File | Embedded Subdocuments | Key Unique / Compound Indexes |
|------------|------------|-----------------------|-------------------------------|
| `users` | `User.model.ts` | None | `externalId` (unique, sparse), `email` (unique), `role`, `cohortId` |
| `modules` | `Module.model.ts` | `chapters[]` (`sections[]`, `studyMaterials[]`), `additionalMaterials[]`, `quiz[]` | `externalId` (unique, sparse), `code` (unique), `{ status: 1, category: 1 }`, text index on `title`, `description`, `chapters.title` |
| `enrollments` | `Enrollment.model.ts` | None | `externalId` (unique, sparse), `{ userId: 1, moduleId: 1 }` (unique), `{ cohortId: 1, moduleId: 1 }` |
| `chapter_notes` | `ChapterNote.model.ts` | None | `externalId` (unique, sparse), `{ userId: 1, moduleId: 1, chapterId: 1 }` (unique), text index on `content` |
| `quiz_attempts` | `QuizAttempt.model.ts` | `selectedAnswers` (`Map<string, number>`) | `externalId` (unique, sparse), `{ userId: 1, moduleId: 1, attemptedAt: -1 }` |
| `certificates` | `Certificate.model.ts` | None | `externalId` (unique, sparse), `credentialId` (unique), `{ userId: 1, moduleId: 1 }` (unique) |
| `certificate_templates` | `CertificateTemplate.model.ts` | None | `externalId` (unique, sparse), `name` (unique) |
| `cohorts` | `Cohort.model.ts` | None | `externalId` (unique, sparse), `status` |
| `faqs` | `Faq.model.ts` | None | `externalId` (unique, sparse), `{ status: 1, createdAt: -1 }` |
| `scheduled_sessions` | `ScheduledSession.model.ts` | None | `externalId` (unique, sparse), `{ userId: 1, dateISO: 1 }` |
| `notifications` | `Notification.model.ts` | None | `externalId` (unique, sparse), `{ userId: 1, read: 1, createdAt: -1 }` |

---

## 3. Identity & Authentication Boundary

- **Supabase Auth** owns user credentials (email/password, JWT issuance).
- **`users.externalId`** stores the Supabase `user.id` (`sub` claim from JWT).
- **Note:** `User.model.ts` currently contains an optional `passwordHash` field (`select: false`, default `''`), which is unused by `user.service.ts` and should be deprecated/removed in a future cleanup migration to match `Security.md`.
