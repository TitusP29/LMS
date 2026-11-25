# INTERGRID IT LMS — Implementation Guide

**Version:** 1.0.0  
**Date:** 2026-11-25  
**Author:** Meshack (Frontend Architect)

---

## 1. Getting Started

### Prerequisites
- Node.js ≥ 20.x
- pnpm ≥ 9.x (preferred) or npm ≥ 10.x

### Installation

```bash
cd LMS
pnpm install       # or: npm install
```

### Development Server

```bash
pnpm run dev       # Starts Vite dev server on http://localhost:3000
```

### Type Check

```bash
pnpm run lint      # Runs tsc --noEmit
```

### Production Build

```bash
pnpm run build     # Outputs to dist/
pnpm run preview   # Preview the production build
```

---

## 2. Environment Variables

Copy `.env.example` to `.env` and fill in values:

```env
GEMINI_API_KEY="your-gemini-api-key"
APP_URL="http://localhost:3000"
```

> **Note:** `GEMINI_API_KEY` is injected automatically by AI Studio in hosted deployments.

---

## 3. Component Development Standards

### 3.1 File Naming
- Component files: `PascalCase.tsx` (e.g., `LearnerHome.tsx`)
- Hook files: `useCamelCase.ts` (e.g., `useEnrollment.ts`)
- Utility files: `camelCase.ts` (e.g., `formatters.ts`)
- Type files: `camelCase.ts` (e.g., `lms.ts`)

### 3.2 Component Template

```tsx
import React from 'react';
import { useLMS } from '../../store/LMSContext';

interface MyComponentProps {
  title: string;
  onAction?: () => void;
}

export const MyComponent: React.FC<MyComponentProps> = ({ title, onAction }) => {
  const { state, navigate } = useLMS();

  return (
    <div className="...">
      <h2 className="font-display text-xl font-semibold">{title}</h2>
    </div>
  );
};
```

### 3.3 Import Conventions
- Use relative imports within feature folders.
- Use `../../store/LMSContext` from deep component paths.
- Barrel exports (`index.ts`) may be added to feature folders as needed.

### 3.4 Tailwind CSS Rules
- Use design system colours from `index.css @theme` tokens.
- Prefer utility composition over custom CSS classes.
- Use responsive prefixes: `sm:`, `md:`, `lg:`, `xl:`.
- Use `glass-light` / `glass-dark` for frosted glass surfaces.

---

## 4. State Management

### 4.1 Accessing State

```tsx
import { useLMS } from '../store/LMSContext';

const { state, currentUser, navigate, enrollInModule } = useLMS();
```

### 4.2 LMSState Shape

See `src/types/lms.ts` for the full type definitions.

Key state slices:
- `state.users` — all user accounts
- `state.modules` — all learning modules
- `state.enrollments` — user ↔ module enrollment records
- `state.notes` — per-chapter private notes
- `state.quizAttempts` — quiz submission history
- `state.certificates` — earned certificates
- `state.notifications` — in-app notifications
- `state.scheduledSessions` — user-created study calendar events
- `state.faqs` — submitted questions and admin answers

### 4.3 Navigation

```tsx
const { navigate } = useLMS();
navigate('/catalog');        // Push route
navigate('/module/mod-001'); // Module deep-link
```

---

## 5. Adding a New Feature Component

1. Create the feature folder: `src/components/<feature>/`
2. Create the component file: `<FeatureName>.tsx`
3. Export the component with a named export.
4. Register the route in `src/App.tsx` `AppRouter` if it's a page.
5. Add the route to the route guard list if it needs authentication.
6. Update `docs/Architecture.md` with the new route.
7. Update `docs/Progress.md` with the completed task.

---

## 6. Type Definitions

All shared types live in `src/types/lms.ts`. When adding new types:

1. Add the interface/type to `lms.ts`.
2. Add the new state slice to `LMSState` interface if needed.
3. Update `LMSContext.tsx` to include the new state and actions.
4. Update `seedData.ts` with appropriate seed values.

---

## 7. Seed Data

`src/data/seedData.ts` exports:
- `SEED_STATE: LMSState` — the full initial application state with demo data
- `DEFAULT_AVATAR_URL: string` — fallback avatar URL

Seed data includes:
- 2 demo users (1 learner: `alex@intergrid.dev` / `password`, 1 admin: `claire@intergrid.dev` / `admin123`)
- 4 published engineering modules
- Pre-populated enrollments, quiz attempts, certificates, and notifications

---

## 8. Asset Management

### Images
- Source images: `src/assets/images/`
- During build, the custom Vite plugin copies `src/assets/` to `dist/src/assets/`
- Reference in components: `/src/assets/images/<filename>.jpg`

### Public Assets
- Static files: `public/assets/`
- Referenced as root-relative: `/assets/<filename>`
- Favicon: `/assets/aistudio/afed7722-ed36-42e9-bf6a-5affdc02d6e6_40c18a9b.jpg`

---

## 9. TypeScript Strict Guidelines

- Never use `as any` — define explicit types
- Avoid non-null assertions (`!`) without a comment explaining why it's safe
- Use optional chaining `?.` and nullish coalescing `??` over truthy checks
- Record types: `Record<string, number>` over index signatures `{ [key: string]: number }`
- Prefer `interface` for object shapes, `type` for unions and computed types

---

## 10. Performance Guidelines

- Avoid creating new object/array literals in JSX props (causes unnecessary re-renders)
- Use `useCallback` for event handlers passed as props
- Use `useMemo` for expensive derived state computations
- Large list components: consider virtualization when list length > 100 items
- Lazy-load heavy route components when code splitting is introduced
