# Developer Profile: Titus

> **ROLE: Database Engineer**  
> **Primary Focus:** MongoDB Atlas, Mongoose Schemas, Database Indexes, Relationships, Controlled Migration Scripts, Seed Data, and Data Integrity.

---

## References

- [Titus.md](file:///c:/Users/Meshack/Documents/lms/LMS/docs/developers/Titus.md)
- [Architecture.md](file:///c:/Users/Meshack/Documents/lms/LMS/docs/Architecture.md)
- [Database.md](file:///c:/Users/Meshack/Documents/lms/LMS/docs/Database.md)
- [Implementation.md](file:///c:/Users/Meshack/Documents/lms/LMS/docs/Implementation.md)
- [Progress.md](file:///c:/Users/Meshack/Documents/lms/LMS/docs/Progress.md)

---

## Responsibilities

- **MongoDB Atlas:** Provision and configure MongoDB Atlas cluster topology, connection pooling, and environment-safe URI handling.
- **Mongoose Schemas:** Define typed Mongoose schemas aligning with core LMS domain entities (`User` profile mapping to Supabase UID, `Module`, `Enrollment`, `ChapterNote`, `QuizAttempt`, `Certificate`, `CertificateTemplate`, `Cohort`, `FAQItem`, `ScheduledSession`, `NotificationItem`).
- **Database Indexes:** Design compound and unique indexes (e.g., `(userId, moduleId)` on enrollments, `(userId, moduleId, chapterId)` on notes, `credentialId` on certificates).
- **Relationships:** Model object references and embedded subdocuments cleanly (e.g., chapters/quiz questions vs. user enrollments and attempts).
- **Migration Scripts:** Author controlled, idempotent migration scripts for schema evolution.
- **Seed Data:** Create idempotent database seed scripts aligned with the LMS curriculum and cohorts.
- **Data Integrity:** Enforce schema validation, unique constraints, and referential consistency rules.

---

## Strict Boundaries & Constraints

- **Coordinate model interfaces with Jude:** Ensure Mongoose models and TypeScript interfaces cleanly support Express services.
- **Authentication architecture:** **Never** change authentication architecture without approval (Supabase Auth owns user credentials; store external auth user IDs / profile metadata rather than local passwords).
- **Secrets protection:** **Never** expose or commit MongoDB Atlas credentials or connection strings.
- **Controlled migrations:** All schema updates must use controlled, documented migration scripts.
- **Scope boundaries:** Do **not** modify frontend components (owned by **Meshack**) or deployment configuration (owned by **Kagiso**) unless explicitly assigned.
- **Verification:** Implement only the next incomplete database task, test schema/migration/seed changes, and update documentation (`Database.md`, `Progress.md`, and this file).

---

## Task Log

### Sprint 2 — Database Schema & Persistence Layer (Planned)

#### 🔲 TASK-DB-001 — MongoDB Connection & Core Mongoose Schemas
**Status:** Pending  
**Scope:** Set up Mongoose connection module and define core schemas (`UserProfile`, `Module`, `Enrollment`, `ChapterNote`, `QuizAttempt`, `Certificate`, `CertificateTemplate`, `Cohort`, `FAQItem`, `ScheduledSession`, `NotificationItem`).

#### 🔲 TASK-DB-002 — Indexes, Relationships & Data Integrity Rules
**Status:** Pending  
**Scope:** Add unique/compound indexes and schema-level validation rules; verify interface compatibility with Jude's services.

#### 🔲 TASK-DB-003 — Controlled Seed & Migration Scripts
**Status:** Pending  
**Scope:** Port initial curriculum/cohort seed structure into idempotent database seed & migration scripts with verification tests.

---

## Cross-Team Coordination

| Collaborator | Interface |
|--------------|-----------|
| **Jude** (Backend) | Mongoose model exports, DTO types, and query contracts |
| **Meshack** (Frontend) | Domain data parity with `src/types/lms.ts` and `src/data/seedData.ts` |
| **Kagiso** (DevOps) | `MONGODB_URI` secret configuration and MongoDB Atlas IP/network access for Render |
