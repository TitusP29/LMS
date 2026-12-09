# INTERGRID IT LMS — Security Architecture & Review

**Version:** 1.2.0  
**Date:** 2026-12-09  
**Owners:** Jude (Backend Security & Auth Verification), Kagiso (Secrets & Deployment Security)  
**Status:** Backend Controls Implemented; Frontend Auth Wiring & Production Env Config Pending

---

## 1. Authentication & Password Security

- **Identity Provider:** **Supabase Auth** owns user credentials, password hashing, email verification, and JWT issuance.
- **No Separate Password System:** Backend services MUST NOT introduce a separate password table, custom password auth flow, or `bcrypt` hashing.
- **Token Flow:**
  1. Frontend authenticates via `@supabase/supabase-js` and obtains a short-lived JWT access token.
  2. Frontend sends `Authorization: Bearer <token>` to the Express API.
  3. `requireAuth` (`backend/middleware/auth.ts`) validates the token via `supabase.auth.getUser(token)` and attaches `req.user = { sub, email, role }`.

---

## 2. Role-Based Access Control (RBAC) & API Authorization

- **Roles:** `learner` (default) and `admin` (read from `app_metadata.role` or `user_metadata.role` on Supabase user).
- **Middleware:**
  - `requireAuth` — returns `401` if header is missing/malformed or token is invalid/expired; `503` if Supabase env vars are unconfigured.
  - `requireRole(...roles)` — returns `403 Insufficient permissions.` when `req.user.role` is not permitted.
- **Security Note:** Assign `admin` roles via Supabase `app_metadata` (server/admin-controlled) rather than client-editable `user_metadata` in production.

---

## 3. API Hardening, CORS, CSRF & Rate Limiting

- **HTTP Security Headers:** `helmet()` enabled globally in `backend/server.ts`.
- **CORS:** Strict allowlist via `ALLOWED_ORIGINS` env var (comma-separated origins, e.g., `https://www.<domain>,https://<domain>`). Requests without `Origin` (server-to-server, curl) are permitted; disallowed browser origins receive `403 CORS policy violation.`.
- **CSRF:** API uses stateless `Authorization: Bearer <token>` headers rather than auth cookies, mitigating standard cookie-based CSRF. Do not switch to cookie auth without adding CSRF tokens / `SameSite=Strict`.
- **Input Validation:** Zod schemas (`backend/schemas/lms.schemas.ts`) + `validate` middleware validate `body`, `params`, and `query`, returning `422` on validation failure.
- **Rate Limiting (`backend/middleware/rateLimiters.ts`):**
  - `globalLimiter`: 100 requests / 15 min (`RATE_LIMIT_MAX`, `RATE_LIMIT_WINDOW_MS`).
  - `mutationLimiter`: 30 requests / 1 min on mutation endpoints.
- **Payload Limit:** `express.json({ limit: '2mb' })`.

---

## 4. Secrets, Environment Variables & Database Permissions

- **Never commit** `.env`, `.env.local`, `MONGODB_URI`, `SUPABASE_ANON_KEY` (server), `SUPABASE_SERVICE_ROLE_KEY`, or `GEMINI_API_KEY`.
- **Frontend Bundle Hygiene:** Only public `VITE_*` variables (`VITE_API_URL`, `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`) may be exposed to Vercel. Never put `MONGODB_URI` or service-role keys in `VITE_*` variables.
- **MongoDB Atlas Permissions:** Use a dedicated database user with `readWrite` scoped only to the LMS database (not `atlasAdmin`). Restrict Network Access to Render's outbound IPs (or static outbound IP if available).
- **Error Handling & Logging:** `errorHandler.ts` masks `5xx` messages in production (`NODE_ENV=production` → `'Internal server error.'`) and never returns stack traces.

---

## 5. File Uploads & External Links

- Currently, `StudyResource.urlOrContent` stores URLs/text metadata in MongoDB; there is no binary multipart upload endpoint.
- If file uploads are added in a future sprint, validate MIME types/extensions, enforce size limits, and store binaries in private object storage (e.g., Supabase Storage / S3) rather than MongoDB or Render ephemeral disk.

---

## 6. HTTPS Enforcement

- **Vercel:** Automatic TLS/SSL for `www.<domain>` and apex `<domain>` with HTTP → HTTPS redirect.
- **Render:** Automatic TLS/SSL for `api.<domain>` with `https://` enforced; set `ALLOWED_ORIGINS` to `https://` origins only in production.
