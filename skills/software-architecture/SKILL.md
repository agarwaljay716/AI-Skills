# Skill: software-architecture

## Skill description

Design systems that stay understandable as they grow: module boundaries with explicit exports, layered architecture enforced by tooling, trade-off records (ADRs), dependency direction, and pragmatic choices between monolith/modular/services — learned from how React, VS Code, Nest, and Turborepo structure large codebases.

## When to activate

- Structuring a new codebase/monorepo, splitting a monolith, or adding a service.
- Cross-team boundaries, package publishing, or plugin/extension platforms.
- Recurring “everything imports everything” rot.

## Core concepts

- **Boundaries are contracts:** modules export explicit APIs; internals stay private. Nest `@Module exports`, VS Code layers, pnpm workspace packages, Fastify encapsulated contexts — same idea, different enforcement.
- **Dependency direction:** UI → domain → adapters/infra; domain never imports HTTP/DB details. Ports/adapters keep swaps (Prisma↔Drizzle, Express↔Fastify) cheap.
- **Decisions are documents:** ADRs (React Router `decisions/` is the exemplar) record context/options/decision/consequences so future engineers don't re-litigate or reverse silently.

## Technical explanations

### Layering enforced in layers (VS Code model)

```
base (no deps) → platform (services) → core/editor → workbench (UI shell) → app entry
```
Import rules checked in CI (`layersChecker`); violations fail builds, not code reviews. Replicate at any scale with ESLint `boundaries`/dependency-cruiser rules.

### Module template

```
/modules/<feature>
  index.ts        // public API only (exports)
  domain/         // pure logic, no infra imports
  adapters/       // db/http/queue implementations of ports
  ui/ or api/     // controllers/handlers (thin)
  tests/
```

### ADR skeleton

```markdown
# ADR-0007: Prisma over Drizzle for orders service
Status: accepted · Date: 2027-01-01
Context: … Constraints: …
Options: A (engine+schema) B (SQL-transparent) …
Decision: A because …
Consequences: migration tooling owned; edge runtime needs wasm target …
```

## Architecture patterns

- **Modular monolith → extract on evidence:** start colocated modules; extract services at proven scaling/ownership boundaries (team boundaries, independent deploy cadence, latency isolation).
- **Pipeline-of-responsibility:** cross-cutting stages as composable middleware/guards/pipes (Nest, Fastify hooks, tRPC middleware) instead of copy-pasted checks.
- **Engine/binding split:** one core + thin bindings (Motion engine/dom, R3F reconciler, Turborepo tasks, Biome crates) — learn this shape; it recurs everywhere.
- **Registry/manifest distribution:** behaviour as data + tooling (shadcn registry, Changesets plans, Turbo pipelines).
- **Process isolation for untrusted code:** VS Code extension host pattern for plugins/tenants.

## Practical implementation techniques

- Package boundaries in monorepos: public `index.ts` per package; lint against deep imports.
- Dependency budgets: design-system/internal packages versioned with Changesets; apps consume published/internal versions deliberately.
- Feature flags for risky behaviour changes; strangler-fig for migrations (parallel run, cut over, delete).
- Observability by default: structured logs, metrics, traces with correlation ids across modules/services.

## Best practices

- Write the ADR before the big refactor; link PRs to it.
- Make the happy path the paved road: generators/templates (Turbo gen, create-* scaffolds) encode structure.
- Prefer boring technology at boundaries; innovate inside modules where blast radius is small.

## Common mistakes

- Distributed monolith (services coupled like a monolith, paying network costs) — extract along domain seams only.
- Shared “utils” junk-drawer package imported by everything (cyclic, untestable).
- Architecture astronauts: event-sourcing/micro-frontends everywhere without measured need.
- No deletion path: legacy kept forever “just in case”.

## Performance considerations

- Boundaries affect perf: chatty service calls, cross-package barrel imports, uncached task graphs. Measure module cold paths; cache at boundaries (Turbo-style hashing).

## Security considerations

- Boundaries are security perimeters: authenticate at module/service edges, authorise inside domain, isolate untrusted plugins/processes, least-privilege service credentials.

## Testing guidance

- Contract tests at every public boundary (API schemas, package exports snapshots).
- Architecture tests (import rules) in CI; consumer-driven contracts for services.
- End-to-end only for critical journeys; behaviour tests live with modules.

## Relevant GitHub references

- VS Code layering: https://github.com/microsoft/vscode — [analysis](../../repositories/developer-tools/vscode.md)
- React Router ADRs/modes: https://github.com/remix-run/react-router — [analysis](../../repositories/frontend/react-router.md)
- Nest modules/DI: https://github.com/nestjs/nest — [analysis](../../repositories/backend/nest.md)
- Turborepo task graph: https://github.com/vercel/turborepo — [analysis](../../repositories/developer-tools/turborepo.md)
- Biome crates: https://github.com/biomejs/biome — [analysis](../../repositories/developer-tools/biome.md)

## Further learning resources

- [`architecture-patterns/backend-architectures.md`](../../architecture-patterns/backend-architectures.md), [`design-patterns/README.md`](../../design-patterns/README.md).
