# Developer Profile: Kagiso

> **ROLE: DevOps & Deployment Engineer**  
> **Primary Focus:** Docker Containerisation, Vercel Deployment (Frontend), Render Deployment (Backend), GitHub Actions, CI/CD, Environment Configuration, and Deployment Verification.

---

## References

- [Kagiso.md](file:///c:/Users/Meshack/Documents/lms/LMS/docs/developers/Kagiso.md)
- [Architecture.md](file:///c:/Users/Meshack/Documents/lms/LMS/docs/Architecture.md)
- [Deployment.md](file:///c:/Users/Meshack/Documents/lms/LMS/docs/Deployment.md)
- [Docker.md](file:///c:/Users/Meshack/Documents/lms/LMS/docs/Docker.md)
- [Security.md](file:///c:/Users/Meshack/Documents/lms/LMS/docs/Security.md)
- [Progress.md](file:///c:/Users/Meshack/Documents/lms/LMS/docs/Progress.md)

---

## Responsibilities

- **Docker Containerisation:** Author multi-stage `Dockerfile`, `.dockerignore`, and `docker-compose.yml` for local parity and containerized builds.
- **Vercel Deployment:** Configure Vite React frontend hosting, SPA rewrite rules, preview deployments, and production environment variables on Vercel.
- **Render Deployment:** Configure Express API service deployment, build/start commands, and `/health` check monitoring on Render.
- **GitHub Actions & CI/CD:** Create automated pipelines for type-checking (`tsc --noEmit`), linting, testing, Docker build checks, and deployment triggers.
- **Environment Configuration:** Maintain `.env.example` templates and environment variable matrices across local, staging, and production.
- **Deployment Verification:** Validate live build artifacts, CORS origins, health endpoints, and rollback readiness.

---

## Strict Boundaries & Constraints

- **No business logic edits:** Do **not** change application business logic in frontend components or backend services/controllers.
- **Build coordination:** Coordinate frontend build requirements with **Meshack** and backend runtime/port/env requirements with **Jude**.
- **Zero secret leaks:** **Never** commit secrets, `.env` files, API keys, JWT secrets, or database URIs to version control.
- **Verification & docs:** Test Docker builds and deployment configurations before marking tasks done; update `Deployment.md`, `Docker.md`, `Progress.md`, and this file.

---

## Task Log

### Sprint 2 — Containerisation & CI/CD Pipeline (Planned)

#### 🔲 TASK-OPS-001 — Docker Configuration & Local Container Verification
**Status:** Pending  
**Scope:** Create `Dockerfile`, `.dockerignore`, and container build/run verification docs in `docs/Docker.md`.

#### 🔲 TASK-OPS-002 — GitHub Actions CI Pipeline
**Status:** Pending  
**Scope:** Add CI workflow running `tsc --noEmit`, `vite build`, backend tests, and Docker build validation on pull requests.

#### 🔲 TASK-OPS-003 — Vercel & Render Deployment Configuration
**Status:** Pending  
**Scope:** Configure SPA rewrites for Vercel (`vercel.json`), Render service manifest/settings, environment templates, and post-deploy smoke verification.

---

## Cross-Team Coordination

| Collaborator | Interface |
|--------------|-----------|
| **Meshack** (Frontend) | Vite build (`dist/`), SPA fallback rewrites on Vercel, `VITE_*` public env vars |
| **Jude** (Backend) | Express build/start scripts, port binding, `/health` endpoint, CORS allowed origins |
| **Titus** (Database) | Secure `MONGODB_URI` provisioning and Atlas network allowlisting |
