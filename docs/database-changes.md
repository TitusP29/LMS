# INTERGRID IT LMS — Database Changes Assessment

**Date:** 2026-12-09  
**Database:** MongoDB Atlas (Mongoose 9.13.1)  
**Status:** Assessment Complete — No New Collections Required for Current Scope

---

## 1. Assessment Summary

After inspecting all 11 Mongoose models in `LMS/backend/models/` against the current requirements (`REQ-01` through `REQ-06`):

- **New Collections Required:** **None.** The existing 11 collections (`users`, `modules`, `enrollments`, `chapter_notes`, `quiz_attempts`, `certificates`, `certificate_templates`, `cohorts`, `faqs`, `scheduled_sessions`, `notifications`) already cover the full LMS domain.
- **Proposed Schema Cleanup (Optional / Low Risk, Pending Approval):**
  1. **`users` (`User.model.ts`):** Deprecate/remove the unused `passwordHash` field (since Supabase Auth owns credentials per `docs/Security.md`), or leave as-is for backward compatibility if any legacy import expects it.
  2. **`backend/database/ensureIndexes.ts`:** Update `.ts` import paths to `.js` to match `backend/server.ts` and `services/*.ts` for clean TypeScript compilation.

---

## 2. Existing vs. Proposed Collection Reference

### Existing Collections (No Structural Changes Required)

- `users` — Learner & admin profiles mapped via `externalId` (Supabase UID)
- `modules` — Courses with embedded `chapters[]`, `additionalMaterials[]`, and `quiz[]`
- `enrollments` — User-module enrollment, `completedChapterIds[]`, `timeSpentMinutes`, `lastAccessedChapterId`
- `chapter_notes` — Private per-user chapter notes
- `quiz_attempts` — Quiz submissions with `scorePercent`, `passed`, `selectedAnswers`
- `certificates` — Issued attendance credentials (`credentialId` unique)
- `certificate_templates` — Admin-managed certificate templates
- `cohorts` — Cohort tracks and schedules
- `faqs` — Learner Q&A (`Pending` | `Published`)
- `scheduled_sessions` — Learner study calendar events
- `notifications` — In-app notifications

### Example JSON Documents (Verified Against Current Mongoose Schemas)

#### `users`
```json
{
  "_id": "6756a1b2c3d4e5f607182901",
  "externalId": "b3c4d5e6-1234-4567-89ab-cdef01234567",
  "email": "learner@intergrid.co.za",
  "name": "Alex Mokoena",
  "role": "learner",
  "headline": "Systems Engineering Practitioner",
  "avatarUrl": "",
  "streakDays": 1,
  "cohortId": "6756a1b2c3d4e5f607182910",
  "joinedAt": "2026-12-09",
  "weeklyGoalHours": 6,
  "emailDigestEnabled": true,
  "autoAdvanceChapters": true
}
```

#### `modules`
```json
{
  "_id": "6756a1b2c3d4e5f607182920",
  "code": "SYS-101",
  "title": "Distributed Systems Foundations",
  "category": "Systems Engineering",
  "difficulty": "Intermediate",
  "status": "Published",
  "instructor": "Claire Ndlovu",
  "description": "Core patterns for resilient distributed architectures.",
  "outcomes": ["Understand consensus", "Design idempotent APIs"],
  "chapters": [
    {
      "externalId": "ch-1",
      "order": 1,
      "title": "CAP Theorem & Consistency",
      "durationMinutes": 25,
      "summary": "Trade-offs between consistency and availability.",
      "sections": [{ "heading": "Overview", "body": "..." }],
      "keyTakeaways": ["Partition tolerance is mandatory"],
      "studyMaterials": []
    }
  ],
  "additionalMaterials": [],
  "quizPassingScore": 75,
  "quiz": [
    {
      "externalId": "q-1",
      "prompt": "Which property cannot be sacrificed during a network partition?",
      "options": ["Consistency", "Availability", "Partition Tolerance"],
      "correctIndex": 2,
      "explanation": "Network partitions must be tolerated in distributed systems."
    }
  ]
}
```

#### `enrollments`
```json
{
  "_id": "6756a1b2c3d4e5f607182930",
  "userId": "6756a1b2c3d4e5f607182901",
  "moduleId": "6756a1b2c3d4e5f607182920",
  "cohortId": "6756a1b2c3d4e5f607182910",
  "enrolledAt": "2026-12-09",
  "completedChapterIds": ["ch-1"],
  "timeSpentMinutes": 25,
  "lastAccessedChapterId": "ch-1",
  "lastAccessedAt": "2026-12-09T12:00:00.000Z"
}
```
