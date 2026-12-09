# INTERGRID IT LMS — Database Migrations & Bootstrap Procedure

**Date:** 2026-12-09  
**Database:** MongoDB Atlas  
**Status:** Read-Only Plan (No migrations executed during audit)

---

## 1. Migration & Bootstrap Principles

- **Idempotency:** All index sync and seed scripts must be safe to run multiple times without duplicating records or failing on existing indexes.
- **No Production Data Loss:** Never drop collections or overwrite production user/enrollment records in automated scripts.
- **Controlled Execution:** Run migrations only against target environments with explicit `MONGODB_URI` set via environment variables (never hardcoded).

---

## 2. Existing Index & Seed Scripts

1. **Index Synchronization (`LMS/backend/database/ensureIndexes.ts`):**
   - Automatically called on server startup in `backend/server.ts` (`await ensureDatabaseIndexes()`).
   - Calls `Model.createIndexes()` across all 11 Mongoose models.
2. **Database Bootstrap (`LMS/backend/seed/seedDatabase.ts`):**
   - Connects to MongoDB, runs `ensureDatabaseIndexes()`, and disconnects cleanly.
   - Currently seeds **no demo data** (demo `SEED_STATE` was intentionally removed).

---

## 3. Recommended Pre-Deployment Migration Steps

### Step 1: Fix `ensureIndexes.ts` Import Extensions (Approval Required)
- Update `../models/*.model.ts` imports in `LMS/backend/database/ensureIndexes.ts` to `../models/*.model.js` so `tsc` compilation and Node ESM resolution behave identically across `backend/`.

### Step 2: Initial Production Bootstrap
1. Provision MongoDB Atlas cluster, database name (e.g., `intergrid_lms`), and least-privilege DB user (`readWrite` on `intergrid_lms`).
2. Run index synchronization against the target database:
   ```bash
   MONGODB_URI="<atlas-uri>" npx tsx backend/seed/seedDatabase.ts
   ```
3. Verify indexes in MongoDB Atlas UI or `mongosh` (`db.users.getIndexes()`, `db.enrollments.getIndexes()`, etc.).

### Step 3: Optional Curriculum & Certificate Template Seeding
- If initial modules, cohorts, or certificate templates are required at launch, create an idempotent `upsert` script keyed by `modules.code`, `cohorts.name`, and `certificate_templates.name` (using `updateOne(..., { $setOnInsert: ... }, { upsert: true })`).

### Step 4: Rollback Strategy
- Index creation is additive and non-destructive; if a new index causes issues, drop only the specific index by name in `mongosh` (`db.<collection>.dropIndex("<indexName>")`).
- Before any future destructive schema migration, take an on-demand MongoDB Atlas snapshot.
