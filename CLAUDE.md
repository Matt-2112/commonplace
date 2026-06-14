# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
pnpm dev:web          # start Next.js dev server (port 3000)
pnpm dev:mobile       # start Expo dev server (opens in Expo Go / simulator)
pnpm build            # build all apps
pnpm typecheck        # type-check all packages
pnpm lint             # lint all packages

# Database (from repo root — runs against packages/db)
pnpm db:generate      # regenerate Prisma client after schema changes
pnpm db:migrate       # create and apply migration (needs DIRECT_URL)
pnpm db:push          # push schema without migration (dev only)
pnpm db:studio        # open Prisma Studio

# Mobile builds (EAS)
cd apps/mobile && pnpm build:ios
cd apps/mobile && pnpm build:android
```

## Environment setup

Copy and fill env files before starting:
- `apps/web/.env.example` → `apps/web/.env.local`
- `apps/mobile/.env.example` → `apps/mobile/.env.local`

Requires a Supabase project. `DATABASE_URL` must point to a Prisma Accelerate or PgBouncer URL (connection pooling for serverless). `DIRECT_URL` is the raw Postgres URL used only by `prisma migrate`.

## Architecture

**Turborepo monorepo** with pnpm workspaces across:
- `apps/web` — Next.js 15 (App Router), deployed to Vercel
- `apps/mobile` — Expo SDK 52 (React Native), built with EAS
- `packages/api` — tRPC v11 router (shared type contract)
- `packages/db` — Prisma schema + client singleton
- `packages/ui` — NativeWind components shared by both apps
- `packages/validators` — Zod schemas used by API, UI, and forms
- `tooling/{tsconfig,eslint,tailwind}` — shared config presets

**API layer**: The web app hosts the tRPC handler at `/api/trpc`. The Expo app calls the same endpoint using a `Bearer` JWT from Supabase SecureStore. There is no separate mobile backend.

**Auth**: Supabase Auth (email/password). Web uses `@supabase/ssr` with cookie-based sessions and a Next.js middleware that refreshes tokens. Mobile uses `expo-secure-store` for token storage. The tRPC handler in `apps/web/app/api/trpc/[trpc]/route.ts` supports both cookie auth (web) and `Authorization: Bearer` (mobile).

**Database**: Prisma ORM against Supabase Postgres. The single schema is at `packages/db/prisma/schema.prisma`. The Prisma client singleton is exported from `packages/db/src/index.ts` and injected into every tRPC context via `apps/web/app/api/trpc/[trpc]/route.ts`.

**Dashboard layout**: Stored as a single `Json` column in `DashboardLayout` per user. The Zod schema in `packages/validators/src/dashboard.ts` defines valid layout structure. The web dashboard uses optimistic updates with a 500ms debounced save: drag-end → local `useReducer` → `dashboard.saveLayout` mutation.

**Social feed**: Write fan-out — a `FeedEvent` row is written when a public entry is created. The feed query reads `FeedEvent` filtered by `actorId IN (followingIds)`, then batch-fetches the referenced entries.

**Shared components**: `packages/ui` contains React Native primitive-only components styled with NativeWind. Web-specific components (dnd-kit wrappers, modals using `<dialog>`) live in `apps/web/components`.

**Public profiles**: `/u/[username]` renders as a Next.js Server Component — no auth required, SEO-indexable. Supabase RLS enforces `isPublic = true` at the DB level as defense-in-depth; ownership is also checked in tRPC procedures.

## Key files

| File | Purpose |
|---|---|
| `packages/db/prisma/schema.prisma` | All data models — source of truth |
| `packages/validators/src/dashboard.ts` | Dashboard layout JSON schema |
| `packages/api/src/root.ts` | tRPC router composition |
| `packages/api/src/trpc.ts` | `protectedProcedure`, `publicProcedure`, context type |
| `apps/web/app/api/trpc/[trpc]/route.ts` | tRPC HTTP handler + auth context creation |
| `apps/web/middleware.ts` | Auth redirect middleware for Next.js routes |
| `apps/mobile/lib/supabase.ts` | Supabase client with SecureStore adapter |
| `apps/mobile/lib/trpc.ts` | Mobile tRPC client with Bearer token injection |
