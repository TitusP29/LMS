import 'dotenv/config';
import crypto from 'node:crypto';
import process from 'node:process';
import { pathToFileURL } from 'node:url';
import bcrypt from 'bcryptjs';
import { Types } from 'mongoose';
import { connectMongoDB, disconnectMongoDB } from '../config/db.js';
import { ensureDatabaseIndexes } from '../database/ensureIndexes.js';
import { CohortModel } from '../models/Cohort.model.js';
import { CertificateTemplateModel } from '../models/CertificateTemplate.model.js';
import { ModuleModel } from '../models/Module.model.js';
import { UserModel } from '../models/User.model.js';
import { EnrollmentModel } from '../models/Enrollment.model.js';

/**
 * Idempotent database bootstrap:
 * - Ensures all Mongoose indexes
 * - Upserts starter cohort, certificate template, and 2 engineering modules
 * - Ensures admin user `juder@intergrid.co.za` exists and is enrolled in CLOUD-101
 */
export async function seedMongoDatabase(): Promise<{
  message: string;
  generatedAdminPassword?: string;
}> {
  await ensureDatabaseIndexes();

  const today = new Date().toISOString().slice(0, 10);

  // 1. Default Cohort
  await CohortModel.updateOne(
    { name: 'Intergrid Engineering Cohort 2026' },
    {
      $setOnInsert: {
        name: 'Intergrid Engineering Cohort 2026',
        track: 'Cloud & Systems Engineering',
        startDate: today,
        status: 'Active',
      },
    },
    { upsert: true }
  );
  const cohort = await CohortModel.findOne({ name: 'Intergrid Engineering Cohort 2026' }).lean();

  // 2. Default Certificate Template
  await CertificateTemplateModel.updateOne(
    { name: 'Intergrid IT Official Seal' },
    {
      $setOnInsert: {
        name: 'Intergrid IT Official Seal',
        issuerTitle: 'Director of Engineering Education · Intergrid IT',
        sealCode: 'IG-SEAL-2026',
        uploadedAt: today,
      },
    },
    { upsert: true }
  );

  // 3. Starter Modules
  const starterModules = [
    {
      code: 'CLOUD-101',
      title: 'Cloud Infrastructure & Production Deployment',
      category: 'Cloud & DevOps',
      difficulty: 'Foundational',
      status: 'Published',
      instructor: 'Jude Radebe',
      description:
        'Design, containerize, and deploy production web applications across Vercel, Render, and MongoDB Atlas with proper DNS and TLS.',
      outcomes: [
        'Separate static SPA hosting from stateless API services',
        'Configure CORS, JWT authentication, and environment secrets',
        'Manage DNS records and SSL verification across custom domains',
      ],
      chapters: [
        {
          externalId: 'cloud-101-ch1',
          order: 1,
          title: 'Modern Full-Stack Hosting Topology',
          durationMinutes: 20,
          summary: 'Separating CDN-backed SPA frontends from Node/Express APIs and managed databases.',
          sections: [
            {
              heading: 'Why Separate Frontend and Backend Hosts',
              body: 'Static SPAs thrive on global edge CDNs like Vercel, while stateful or long-running Express APIs run cleanly on Render connected to MongoDB Atlas.',
            },
          ],
          keyTakeaways: [
            'Never expose database URIs in client bundles',
            'Use explicit CORS allowlists for cross-origin API calls',
          ],
          studyMaterials: [],
        },
        {
          externalId: 'cloud-101-ch2',
          order: 2,
          title: 'DNS, TLS & Health Verification',
          durationMinutes: 25,
          summary: 'Mapping apex, www, and api subdomains cleanly without breaking existing email or registrar records.',
          sections: [
            {
              heading: 'Health Endpoints & Readiness',
              body: 'Always expose a lightweight /api/health endpoint that verifies database connectivity for automated uptime checks.',
            },
          ],
          keyTakeaways: [
            'Verify DNS propagation before cutting over production traffic',
            'Monitor /api/health after every deployment',
          ],
          studyMaterials: [],
        },
      ],
      additionalMaterials: [],
      quizPassingScore: 70,
      quiz: [
        {
          externalId: 'cloud-101-q1',
          prompt: 'Which component should hold MONGODB_URI in a Vercel + Render architecture?',
          options: [
            'The Vercel frontend bundle',
            'The Render backend environment variables',
            'Committed inside .env.example',
          ],
          correctIndex: 1,
          explanation: 'Database credentials must remain strictly on the backend server (Render).',
        },
        {
          externalId: 'cloud-101-q2',
          prompt: 'Why is a vercel.json rewrite needed for pushState SPAs?',
          options: [
            'To compile TypeScript',
            'To route deep links back to /index.html instead of returning 404',
            'To connect directly to MongoDB',
          ],
          correctIndex: 1,
          explanation: 'Static hosts need non-asset paths rewritten to /index.html for client-side routing.',
        },
      ],
    },
    {
      code: 'SYS-101',
      title: 'Systems Engineering & API Resilience',
      category: 'Systems Engineering',
      difficulty: 'Intermediate',
      status: 'Published',
      instructor: 'Jude Radebe',
      description:
        'Build fault-tolerant REST APIs with schema validation, rate limiting, and indexed document data models.',
      outcomes: [
        'Validate all API boundaries with Zod schemas',
        'Design compound and unique MongoDB indexes for data integrity',
      ],
      chapters: [
        {
          externalId: 'sys-101-ch1',
          order: 1,
          title: 'Request Validation & Rate Limiting',
          durationMinutes: 20,
          summary: 'Protecting API endpoints from malformed payloads and abuse.',
          sections: [
            {
              heading: 'Defense in Depth',
              body: 'Combine Helmet headers, strict Zod payload validation, and route-level rate limiters before hitting database services.',
            },
          ],
          keyTakeaways: [
            'Validate params, query, and body at the route boundary',
            'Mask internal 5xx errors in production responses',
          ],
          studyMaterials: [],
        },
      ],
      additionalMaterials: [],
      quizPassingScore: 70,
      quiz: [
        {
          externalId: 'sys-101-q1',
          prompt: 'What HTTP status code should schema validation errors return in this LMS?',
          options: ['200', '422', '500'],
          correctIndex: 1,
          explanation: 'Centralized errorHandler maps ZodError to 422 Unprocessable Entity.',
        },
      ],
    },
  ];

  for (const mod of starterModules) {
    await ModuleModel.updateOne(
      { code: mod.code },
      { $setOnInsert: mod },
      { upsert: true }
    );
  }
  const cloudModule = await ModuleModel.findOne({ code: 'CLOUD-101' }).lean();

  // 4. Ensure Admin User (`juder@intergrid.co.za`) + Starter Enrollment
  let generatedAdminPassword: string | undefined;
  const adminEmail = 'juder@intergrid.co.za';
  let adminUser = await UserModel.findOne({ email: adminEmail });

  if (!adminUser) {
    const rawPassword =
      process.env.SEED_ADMIN_PASSWORD || crypto.randomBytes(9).toString('base64url');
    if (!process.env.SEED_ADMIN_PASSWORD) {
      generatedAdminPassword = rawPassword;
    }
    const passwordHash = await bcrypt.hash(rawPassword, 12);
    const id = new Types.ObjectId();
    adminUser = await UserModel.create({
      _id: id,
      externalId: id.toString(),
      email: adminEmail,
      passwordHash,
      name: 'Jude Radebe',
      role: 'admin',
      headline: 'Lead Architect & Administrator · Intergrid IT',
      cohortId: cohort?._id ?? null,
      joinedAt: today,
    });
  } else if (adminUser.role !== 'admin') {
    adminUser.role = 'admin';
    await adminUser.save();
  }

  if (adminUser && cloudModule) {
    await EnrollmentModel.updateOne(
      { userId: adminUser._id, moduleId: cloudModule._id },
      {
        $setOnInsert: {
          userId: adminUser._id,
          moduleId: cloudModule._id,
          cohortId: cohort?._id ?? null,
          enrolledAt: today,
          completedChapterIds: [],
          timeSpentMinutes: 0,
          lastAccessedChapterId: cloudModule.chapters[0]?.externalId ?? '',
          lastAccessedAt: new Date().toISOString(),
        },
      },
      { upsert: true }
    );
  }

  console.log('[seed] Indexes ensured, starter curriculum & admin bootstrap complete.');
  return {
    message: 'Database seeded with starter curriculum and admin user.',
    generatedAdminPassword,
  };
}

// Allow direct CLI execution: `npx tsx backend/seed/seedDatabase.ts`
const isMainModule =
  process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;

if (isMainModule) {
  connectMongoDB()
    .then(() => seedMongoDatabase())
    .then((result) => {
      console.log('Database bootstrap complete:', result.message);
      if (result.generatedAdminPassword) {
        console.log('Admin account created -> email: juder@intergrid.co.za');
        console.log('Temporary password:', result.generatedAdminPassword);
      }
      return disconnectMongoDB();
    })
    .catch((err) => {
      console.error('Database bootstrap failed:', err);
      process.exit(1);
    });
}
