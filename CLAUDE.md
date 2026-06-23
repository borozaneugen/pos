# pos — Claude guide

SaaS POS platform. 

## Architecture intent

- `services/core` owns the canonical POS domain (tenants, locations, catalogs, orders, payments, inventory, audit).
- `apps/dashboard` is the cross-vertical control plane (tenant/store admin, billing, reporting).
- **Future** vertical services will wrap `core` — adding vertical-specific endpoints and either calling `core` over HTTP or sharing domain via `@pos/db`. Coupling style is intentionally **deferred**. The package layout (`@pos/api-client` subpath exports, `@pos/db` shared, vertical apps under `apps/*`) is shaped to support this without restructuring later.

**Rule:** apps never import services directly. App ↔ service traffic goes through `@pos/api-client`.

## Stack

- **Monorepo:** Turborepo + pnpm workspaces
- **Frontend:** Next.js App Router (Turbopack as the bundler inside apps)
- **Backend:** NestJS
- **DB:** PostgreSQL + Prisma (single schema in `packages/db`)
- **Validation:** Zod (single source of truth in `packages/validators`; types inferred into `@pos/types`)
- **Node:** 24 LTS (`.nvmrc`)
- **Auth:** not chosen yet — explicitly deferred

## Layout & package names

| Path | Package | Role |
|---|---|---|
| `apps/dashboard` | `@pos/dashboard` | Next.js — central control plane |
| `services/core` | `@pos/core-api` | NestJS — POS core domain |
| `packages/types` | `@pos/types` | Pure TS domain types & DTOs (no runtime) |
| `packages/validators` | `@pos/validators` | Zod schemas → infer types |
| `packages/ui` | `@pos/ui` | Shared React components (shadcn-style registry) |
| `packages/api-client` | `@pos/api-client` | Typed HTTP clients; subpath `/core` (more added per vertical) |
| `packages/db` | `@pos/db` | Prisma schema + generated client |
| `packages/config-ts` | `@pos/config-ts` | tsconfig presets: base, nextjs, nestjs, react-lib |
| `packages/config-eslint` | `@pos/config-eslint` | ESLint flat-config presets |

Naming convention: app directories use the domain name (`dashboard`); services append `-api` (`core-api`) so a future vertical pair like `apps/food` (`@pos/food`) and `services/food` (`@pos/food-api`) won't collide.

## Dependency graph (current scope)

```
apps/dashboard ──► @pos/api-client/core ──► (HTTP) services/core ──► @pos/db

@pos/{types, validators, ui}  consumed by  apps/dashboard and (types/validators) services/core
```

## Conventions

- **Schemas first.** New endpoints/entities start as a Zod schema in `@pos/validators`; types come from `z.infer`, not hand-written in `@pos/types`. `@pos/types` re-exports those inferred types plus pure-type-only utilities.
- **No service imports from apps.** Always go through `@pos/api-client/<service>`.
- **DB access only from services.** Apps never import `@pos/db`.
- **Subpath exports for `api-client`.** Import from `@pos/api-client/core`, never from the package root. New services get their own subpath (e.g. `/food` later).
- **Shared configs by extension.** tsconfig and ESLint presets live in `packages/config-*`; per-package configs just `extends` them.

## Commands

Root scripts proxy to Turbo:

```
pnpm dev         # turbo run dev
pnpm build       # turbo run build
pnpm lint        # turbo run lint
pnpm typecheck   # turbo run typecheck
pnpm test        # turbo run test
```

Scope to a workspace: `pnpm --filter @pos/core-api <script>`.

## Deferred decisions (don't invent answers — ask)

- Auth (Clerk vs Auth.js vs custom JWT).
- Future vertical services: HTTP-via-`@pos/api-client` vs shared domain package.
- `api-client` transport: hand-written fetch vs `ts-rest` vs OpenAPI-generated.
- shadcn registry setup details (per-app themes).
- CI/CD, Vercel project linking, env var strategy, tests setup.
