import 'dotenv/config';
import process from 'node:process';
import { pathToFileURL } from 'node:url';
import { connectMongoDB, disconnectMongoDB } from '../config/db.js';
import { ensureDatabaseIndexes } from '../database/ensureIndexes.js';

/**
 * seedDatabase.ts
 *
 * The original SEED_STATE demonstration data has been removed per the
 * migration to the Express + MongoDB backend (see /backend).
 *
 * To seed the database with real data:
 *  1. Populate your own cohort, module, and certificate template documents
 *     using the Admin API endpoints or a custom migration script.
 *  2. Never commit production or PII data into seed scripts.
 *
 * This file retains the connection and index-sync bootstrap so it can
 * be extended with real, project-specific seed fixtures.
 */
export async function seedMongoDatabase(): Promise<{ message: string }> {
  await ensureDatabaseIndexes();
  console.log('[seed] Database indexes ensured. No demo data seeded (seed data removed).');
  return { message: 'Indexes ensured. No demo data seeded.' };
}

// Allow direct CLI execution: `npx tsx backend/seed/seedDatabase.ts`
const isMainModule =
  process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;

if (isMainModule) {
  connectMongoDB()
    .then(() => seedMongoDatabase())
    .then((result) => {
      console.log('Database bootstrap complete:', result.message);
      return disconnectMongoDB();
    })
    .catch((err) => {
      console.error('Database bootstrap failed:', err);
      process.exit(1);
    });
}
