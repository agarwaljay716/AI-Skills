# Case Studies

Short, verified reconstructions of engineering decisions inside the reference repositories — each links its analysis for source evidence. Use these as worked examples when agents face similar choices.

## 1. Tailwind CSS v4: incremental compiler with safe fallback

**Problem:** adding one utility re-ran sorting/optimising/printing over the whole stylesheet.
**Decision:** cache per-candidate ASTs (already done) extended to cache optimised/flattened utility output; merge only new candidates; stitch cached output; detect unhandled cases and return `null` → fall back to full build.
**Evidence:** `incremental.ts` design comment; Rust oxide scanner (`crates/oxide/src/{extractor,scanner,fast_skip.rs}`) for extraction speed.
**Takeaway:** optimise at the unit of change, keep a correctness fallback. See [Tailwind analysis](../repositories/frontend/tailwindcss.md).

## 2. shadcn/ui: components as registry data + codemods

**Problem:** npm component libraries lock visuals/APIs; copy-paste doesn't scale to upgrades.
**Decision:** declarative `registry.json` manifest (deps/files/cssVars) + CLI (`add/diff/apply/migrate`) + AST codemods preserving trivia + fixture tests across Next/Vite/Remix + MCP server for agents.
**Evidence:** `apps/v4/registry.json`, `packages/shadcn/src/commands/*`, `packages/registry/src/codemod/*`, `packages/tests/fixtures/*`.
**Takeaway:** distribution as data + mechanical upgrades beats both npm lock-in and ad-hoc copying. See [shadcn/ui analysis](../repositories/frontend/shadcn-ui.md).

## 3. React Router: five modes on one core + ADRs

**Problem:** frameworks force all-or-nothing adoption (SPA router vs full-stack framework).
**Decision:** pure router state machine core; Declarative → Data → Framework modes (plus unstable RSC modes); platform adapters (Node/Express/Cloudflare); 19 ADRs in `decisions/` including “don't rely on tree-shaking for correctness” (client/server split).
**Evidence:** `AGENTS.md`, `packages/react-router/lib/router/`, `decisions/0002/0009/0010`.
**Takeaway:** progressive adoption + recorded decisions prevent both lock-in and secret leakage. See [React Router analysis](../repositories/frontend/react-router.md).

## 4. VS Code: enforced layering + process-isolated extensions

**Problem:** a huge Electron app rots without boundaries; third-party extensions must not crash/exfiltrate the shell.
**Decision:** `base→platform→editor→workbench→code` layers with service registry DI; CI `layersChecker`; extensions in separate host process over RPC with declarative `contributes`.
**Evidence:** `src/vs/{base,platform,editor,workbench,code}`, build layer checker, Electron hardening (`contextIsolation/sandbox/CSP`).
**Takeaway:** enforce architecture in tooling; isolate untrusted code by process. See [VS Code analysis](../repositories/developer-tools/vscode.md).

## 5. Prisma → Drizzle spectrum (with Supabase/Hasura)

**Problem:** ORMs trade generation, transparency, edge runtime, and authZ placement.
**Decision evidence:** Prisma (schema DSL + Rust engine + generated client) vs Drizzle (TS schema + SQL builder + drivers, no engine) vs Supabase (RLS in Postgres + PostgREST) vs Hasura (compiled permissions → SQL).
**Takeaway:** pick by runtime (edge?), team SQL fluency, and where authZ must live — see [ORM design guide](../architecture-patterns/orm-design.md).

## 6. Motion vs GSAP: engines, tiers, timelines

**Problem:** one animation library rarely fits micro-interactions + choreographed scroll scenes.
**Decision evidence:** Motion layers engine/binding with MotionValues + variants + tiered bundles; GSAP centres timelines/plugins (ScrollTrigger/Flip) with per-plugin licensing.
**Takeaway:** springs/gestures/layout → Motion; sequenced scroll/SVG scenes → GSAP; simple states → CSS. See [animation approaches](../architecture-patterns/animation-approaches.md).

## Related

- [design-patterns README](../design-patterns/README.md) · [backend-architectures](../architecture-patterns/backend-architectures.md) · [rendering-strategies](../architecture-patterns/rendering-strategies.md)
