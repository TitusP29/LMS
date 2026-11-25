# INTERGRID IT LMS — Project Rules

## Project Overview

**Name:** Intergrid IT LMS  
**Type:** Enterprise-grade IT Learning Management System  
**Stack:** React 19, TypeScript 7, Vite 8, Tailwind CSS 4, Lucide React, Motion, Google Generative AI  
**Design Language:** Monochrome Swiss minimalism — `#09090B` (ink) on `#FAFAFA` (paper)

---

## Mandatory Conventions

### 1. Architecture Compliance
- Read `docs/Architecture.md` before making structural changes.
- Read `docs/Implementation.md` for coding standards.
- Read `docs/Progress.md` for current state and open tasks.
- Read domain docs relevant to your role (`docs/Security.md`, `docs/Database.md`, `docs/API.md`, `docs/Deployment.md`, `docs/Docker.md`).
- Read your developer profile in `docs/developers/<YourName>.md`.

### 2. Code Quality
- Write clean, readable, self-documenting TypeScript.
- Prefer composition over inheritance.
- Keep components under ~300 lines; extract sub-components when exceeded.
- Use named exports for components.
- Use `React.FC<Props>` for all functional components.
- Never use `any` — define explicit types in `src/types/`.
- Prefer `const` over `let`; never use `var`.

### 3. Separation of Concerns
- State management lives in `src/store/` (React Context).
- Types live in `src/types/`.
- Utility functions live in `src/utils/`.
- Components are organized by feature in `src/components/<feature>/`.
- Shared / reusable components live in `src/components/shared/`.
- Seed/mock data lives in `src/data/`.

### 4. Styling
- Use Tailwind CSS v4 utility classes exclusively.
- Global CSS tokens are defined in `src/index.css` under `@theme`.
- Do NOT write inline `style={{}}` for layout; use Tailwind.
- Design system colours: `#09090B` (foreground), `#FAFAFA` (background), `#E4E4E7` (border).
- Glassmorphism utilities: `.glass-light` and `.glass-dark` defined in `index.css`.

### 5. Role & Boundary Discipline
- **Meshack (Frontend):** Do not modify backend architecture, database schemas, or deployment pipelines without approval.
- **Jude (Backend):** Supabase Auth owns user credentials; do not introduce a separate password system or unnecessary `bcrypt` implementation. Coordinate database interfaces with Titus.
- **Titus (Database):** Never change authentication architecture without approval. Never expose database credentials. Use controlled migrations. Do not modify frontend components or deployment config unless explicitly assigned.
- **Kagiso (DevOps):** Do not change application business logic. Coordinate build requirements with Meshack and Jude. Never commit secrets or environment files.
- Do not add new npm packages without team discussion.

### 6. Git Discipline
- Branch naming: `feat/<feature>`, `fix/<issue>`, `docs/<update>`, `refactor/<scope>`.
- Commit messages follow Conventional Commits: `feat:`, `fix:`, `docs:`, `refactor:`, `test:`, `chore:`.
- Each commit should be atomic and pass TypeScript checks.

### 7. Testing
- Run `pnpm run lint` (TypeScript check) before every commit.
- Run `pnpm run build` before marking a task complete.
- Write tests for new utility functions when feasible.

### 8. Documentation
- Update `docs/Progress.md` after completing each task.
- Update your `docs/developers/<YourName>.md` developer log.
- Document architectural decisions with rationale.

### 9. Developer Assignment
- Work only on tasks explicitly assigned to you in your developer profile.
- Do not overwrite or refactor another developer's completed work without explicit approval.
- Report conflicts before proceeding.

---

## Team Structure

| Developer | Role | Responsibility | Profile |
|-----------|------|---------------|---------|
| **Meshack** | Frontend Architect | Frontend restructuring, React, Vite, TypeScript, reusable components, frontend deployment prep | [Meshack.md](file:///c:/Users/Meshack/Documents/lms/LMS/docs/developers/Meshack.md) |
| **Jude** | Backend Engineer | Express API, Supabase JWT verification, RBAC, controllers & services, Zod validation, security middleware, backend tests | [Jude.md](file:///c:/Users/Meshack/Documents/lms/LMS/docs/developers/Jude.md) |
| **Titus** | Database Engineer | MongoDB Atlas, Mongoose schemas, indexes, relationships, controlled migrations, seed data, data integrity | [Titus.md](file:///c:/Users/Meshack/Documents/lms/LMS/docs/developers/Titus.md) |
| **Kagiso** | DevOps & Deployment Engineer | Docker containerisation, Vercel deployment, Render deployment, GitHub Actions, CI/CD, env config, deployment verification | [Kagiso.md](file:///c:/Users/Meshack/Documents/lms/LMS/docs/developers/Kagiso.md) |

---

## Conflict Resolution

If a requirement conflicts with the approved architecture:
1. Stop implementation.
2. Document the conflict in `docs/Progress.md` under "Outstanding Issues".
3. Notify the team lead.
4. Do not proceed until resolved.
