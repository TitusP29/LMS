import dotenv from 'dotenv';
import path from 'node:path';
import process from 'node:process';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, '.env') });
dotenv.config(); // Also load root .env if present
import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import { connectMongoDB } from './config/db.js';
import { ensureDatabaseIndexes } from './database/ensureIndexes.js';
import { globalLimiter } from './middleware/rateLimiters.js';
import { healthRouter } from './routes/health.routes.js';
import { authRouter } from './routes/auth.routes.js';
import { meRouter } from './routes/me.routes.js';
import { modulesRouter } from './routes/modules.routes.js';
import { enrollmentsRouter } from './routes/enrollments.routes.js';
import { notesRouter } from './routes/notes.routes.js';
import { quizRouter } from './routes/quiz.routes.js';
import { certificatesRouter } from './routes/certificates.routes.js';
import { faqsRouter } from './routes/faqs.routes.js';
import { sessionsRouter } from './routes/sessions.routes.js';
import { notificationsRouter } from './routes/notifications.routes.js';
import { adminRouter } from './routes/admin.routes.js';
import { errorHandler } from './middleware/errorHandler.js';

const app = express();

// ─── Security Middleware ───────────────────────────────────────────────────────
app.use(helmet());

const allowedOrigins = (process.env.ALLOWED_ORIGINS ?? 'http://localhost:3000')
  .split(',')
  .map((o) => o.trim());

app.use(
  cors({
    origin: (origin, cb) => {
      // Allow requests with no origin (e.g., curl, Postman, server-to-server)
      if (!origin) return cb(null, true);
      if (allowedOrigins.includes(origin)) return cb(null, true);
      cb(new Error(`CORS: origin '${origin}' not allowed`));
    },
    credentials: true,
  })
);

app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true }));

// ─── Global Rate Limiter ───────────────────────────────────────────────────────
app.use(globalLimiter);

// ─── API Routes ────────────────────────────────────────────────────────────────
app.use('/api/health', healthRouter);
app.use('/api/auth', authRouter);
app.use('/api/me', meRouter);
app.use('/api/modules', modulesRouter);
app.use('/api/enrollments', enrollmentsRouter);
app.use('/api/notes', notesRouter);
app.use('/api/modules', quizRouter);        // /api/modules/:id/quiz-attempts
app.use('/api/certificates', certificatesRouter);
app.use('/api/faqs', faqsRouter);
app.use('/api/sessions', sessionsRouter);
app.use('/api/notifications', notificationsRouter);
app.use('/api/admin', adminRouter);

// ─── 404 Handler ─────────────────────────────────────────────────────────────
app.use((_req, res) => {
  res.status(404).json({ success: false, error: 'Route not found.' });
});

// ─── Centralized Error Handler ────────────────────────────────────────────────
app.use(errorHandler);

// ─── Bootstrap ────────────────────────────────────────────────────────────────
const PORT = Number(process.env.PORT ?? 5000);

async function bootstrap(): Promise<void> {
  await connectMongoDB();
  await ensureDatabaseIndexes();
  app.listen(PORT, () => {
    console.log(`[server] INTERGRID LMS API listening on port ${PORT} (${process.env.NODE_ENV})`);
  });
}

const isMainModule =
  process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;

if (isMainModule) {
  bootstrap().catch((err: unknown) => {
    console.error('[server] Fatal startup error:', err);
    process.exit(1);
  });
}

export { app };
