# INTERGRID IT LMS — Security Architecture

**Version:** 1.1.0  
**Date:** 2026-11-30  
**Owners:** Jude (Backend Security & Auth Verification), Kagiso (Secrets & Deployment Security)  
**Status:** Backend Security Controls Implemented (`backend/middleware/auth.ts`, `rateLimiters.ts`, `errorHandler.ts`)

---

## 1. Authentication Ownership

- **Identity Provider:** **Supabase Auth** owns user credentials, password hashing, email verification, and JWT issuance.
- **No Separate Password System:** Backend services MUST NOT introduce a separate password table, custom password auth flow, or unnecessary `bcrypt` hashing.
- **Token Flow:**
  1. Client authenticates via Supabase Auth and receives a signed JWT access token.
  2. Client includes `Authorization: Bearer <token>` on Express API requests.
  3. Express middleware verifies the JWT signature and claims against Supabase's JWKS / JWT configuration before granting access.

---

## 2. Role-Based Access Control (RBAC)

Roles defined in the domain (`src/types/lms.ts`):
- `learner`: Access to personal enrollments, chapter progress, private chapter notes, quiz attempts, personal certificates, profile, and FAQ submission.
- `admin`: All learner permissions plus course status management, study material uploads, manual certificate issuance, certificate template management, FAQ publishing, and cohort/student enrollment management.

Middleware layers (Jude):
- `requireAuth` — validates Supabase JWT and attaches authenticated user context (`sub`, `email`, `role`).
- `requireRole('admin')` — rejects unauthorized roles with `403 Forbidden`.

---

## 3. Input Validation & API Hardening

- **Zod Validation:** Every `POST`, `PUT`, `PATCH`, and parameterized `GET` route must validate `req.body`, `req.params`, and `req.query` via Zod schemas.
- **Security Middleware (Express):**
  - `helmet` for HTTP security headers
  - Strict `cors` allowlist matching deployed Vercel frontend origin(s)
  - Rate limiting on auth-sensitive and mutation endpoints
  - Centralized error handling that never leaks stack traces or internal DB details in production

---

## 4. Secrets & Credential Handling

- **Never commit** `.env`, `.env.local`, MongoDB Atlas URIs, Supabase service-role keys, or Gemini API keys.
- Only public client variables (`VITE_*`) may be exposed to the browser bundle.
- Production secrets are managed in Vercel (frontend) and Render (backend) environment dashboards by Kagiso.
