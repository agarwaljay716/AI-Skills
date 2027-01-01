# Design Patterns

Cross-repository patterns verified in the 40 source analyses. Each pattern lists where it was observed so agents can verify in source.

## Engine / binding split

One framework-agnostic core, thin bindings per surface.
- Motion: `motion-dom` engine vs `framer-motion` React binding — https://github.com/motiondivision/motion/tree/main/packages/motion-dom/src
- R3F: React reconciler host-config over Three.js — https://github.com/pmndrs/react-three-fiber/tree/master/packages/fiber/src/core
- Biome: Rust compiler crates (parser/syntax/analyser/formatter) + npm wrappers — https://github.com/biomejs/biome/tree/main/crates

## Headless behaviour, owned presentation

Accessibility/keyboard logic in primitives; pixels in themes/recipes.
- Radix Primitives (`primitive`, `slot`, `presence`, `use-controllable-state`) — https://github.com/radix-ui/primitives/tree/main/packages/react
- shadcn/ui registry recipes over Radix — https://github.com/shadcn-ui/ui/blob/main/apps/v4/registry.json

## Schema as contract (generate everything)

One declarative source drives types, migrations, validation, docs.
- Prisma `schema.prisma` → client + migrations — https://github.com/prisma/orm/blob/orm/ARCHITECTURE.md
- Drizzle TS schema → types + Kit migrations — https://github.com/drizzle-team/drizzle-orm/tree/main/drizzle-orm/src
- Fastify JSON Schemas → validators + serializers — https://github.com/fastify/fastify/blob/main/lib/route.js
- Tailwind `@theme` tokens → utilities — https://github.com/tailwindlabs/tailwindcss/blob/main/packages/tailwindcss/src/design-system.ts

## Authorisation compiled into the query

Policies become SQL predicates so no access path can forget them.
- Supabase RLS + PostgREST — https://github.com/supabase/supabase/tree/master/apps/docs
- Hasura row/column permissions → SQL — https://github.com/hasura/graphql-engine/tree/master/architecture

## Incremental with safe fallback

Cache at the unit of change; detect unhandled cases; fall back to the correct full path.
- Tailwind incremental candidates — https://github.com/tailwindlabs/tailwindcss/blob/main/packages/tailwindcss/src/incremental.ts
- Turborepo content-hash caching (declare all inputs) — https://github.com/vercel/turborepo/tree/main/crates/turborepo-cache

## Pipeline of responsibility

Ordered stages own one concern each: parse → validate → authenticate → authorise → handle → serialise.
- Fastify hooks — https://github.com/fastify/fastify/blob/main/lib/hooks.js
- Nest guards/interceptors/pipes/filters — https://github.com/nestjs/nest/tree/master/packages/core
- tRPC middleware — https://github.com/trpc/trpc/tree/main/packages/server/src

## Registry / manifest distribution

Components/features described as data, installed/applied by tooling with codemods.
- shadcn/ui CLI + codemods + MCP — https://github.com/shadcn-ui/ui/tree/main/packages/shadcn/src/commands
- Changesets intent-files → release plans — https://github.com/changesets/changesets/tree/main/packages/cli/src

## Value-without-render (external stores)

High-frequency values live outside UI-framework renders; components subscribe selectively.
- Zustand vanilla core + `useSyncExternalStore` — https://github.com/pmndrs/zustand/blob/main/src/vanilla.ts
- Motion MotionValues + shared frameloop — https://github.com/motiondivision/motion/tree/main/packages/motion-dom/src/value

## Process isolation for untrusted code

Plugins/extensions run separately behind RPC capability APIs.
- VS Code extension host — https://github.com/microsoft/vscode/tree/main/src/vs/workbench
- Electron hardening in `src/vs/code/electron-main` (contextIsolation/sandbox/CSP)

## Architecture decision records

Versioned `decisions/` documenting context/options/consequences.
- React Router `decisions/` (0001–0019) — https://github.com/remix-run/react-router/tree/main/decisions

## Finite-state disclosure

Component states as enumerated strings exposed via `data-*`, shared by CSS/tests/docs.
- Radix `data-state` + presence state machines — https://github.com/radix-ui/primitives/blob/main/philosophy.md

## Related

- [`../architecture-patterns/rendering-strategies.md`](../architecture-patterns/rendering-strategies.md) · [`../skills/software-architecture/SKILL.md`](../skills/software-architecture/SKILL.md)
