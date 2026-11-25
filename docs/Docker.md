# INTERGRID IT LMS — Docker Containerisation Guide

**Version:** 1.0.0  
**Date:** 2026-11-25  
**Owner:** Kagiso (DevOps & Deployment Engineer)  
**Status:** Architecture Approved — Dockerfile & Compose Pending

---

## 1. Containerisation Goals

- Provide reproducible local and production builds without altering application business logic.
- Keep container images lean using multi-stage builds and `.dockerignore` (excluding `node_modules`, `dist`, `.env`, `.git`).
- Never bake secrets (`MONGODB_URI`, API keys, `.env`) into Docker layers.

---

## 2. Planned Container Targets

1. **Frontend Image / Stage:**
   - Build stage: Node 20+ Alpine, install deps, run `vite build`
   - Serve stage: Static asset serving (e.g., Nginx with SPA `try_files $uri /index.html` fallback) or Vercel-managed builds
2. **Backend API Image (Express):**
   - Build stage: compile TypeScript server bundle
   - Runtime stage: non-root Node user, expose configured `PORT`, healthcheck hitting `/api/health`
3. **Local Orchestration (`docker-compose.yml`):**
   - Frontend + Backend services wired with `.env` passed at runtime (gitignored)

---

## 3. Verification Checklist

- [ ] `docker build` succeeds cleanly with zero secret files copied into image
- [ ] Container starts and responds to health check
- [ ] Environment variables injected only at runtime
- [ ] Document any build-arg or port changes with Meshack and Jude
