# Testing & Debugging

How the reference repositories prove correctness, and how to apply the same discipline. Pyramid: many unit, fewer integration (real boundaries), few e2e journeys.

## What each reference system does (verified)

| System | Testing approach |
| --- | --- |
| React | Jest renderer/compiler fixtures; internal test utils |
| Radix | Vitest colocated + Playwright w/ axe a11y + Storybook |
| shadcn/ui | Unit + fixture projects per framework (next/vite/remix) |
| Tailwind | cargo + vitest + benchmarks + integration suites |
| Prisma/Drizzle | Real-DB integration matrices + type tests |
| Fastify | borp suites mirroring `lib/` topics |
| three.js / GSAP / drei | Runnable examples/visual review (documented trade-off) |
| VS Code | Unit/integration/smoke + CI layer-checker enforcement |
| Biome/ESLint | Snapshot/RuleTester spec fixtures; conformance vs incumbents |
| Turborepo/Changesets | Crate/package tests + example/fixture monorepos |

## Playbook by level

### Unit (pure logic, fast)
- Domain rules, parsers, token derivations, variant/timeline specs (as data).
- Tools: Vitest/Jest, cargo test. Command: run on every save/PR.

### Component (behaviour, not implementation)
- Query by role/label/text (Testing Library); drive with user events.
- Keyboard + axe per interactive widget; visual states via Storybook.
- RuleTester-style harness when shipping many rules/checks (ESLint model).

### Integration (real boundaries)
- HTTP + real DB (testcontainers): migrations up/down, RLS/permission matrices, N+1 checks via query counts.
- Contract snapshots: OpenAPI/schema diffs, package-export snapshots — breaking changes fail CI.

### E2E (critical journeys only)
- Playwright against production build; shard in CI; deterministic data/seeds; no `sleep()` waits.
- Smoke previews before promotion; quarantine flakes with owner+issue within 24h.

### Visual / perf / a11y
- Screenshot regression per component × theme × state (Chromatic-style).
- Lighthouse CI budgets + bundle diffs; k6 for hot endpoints; FPS checks for 3D/animation.
- axe + keyboard + screen-reader passes; contrast linting for tokens.

## Debugging workflow

1. Reproduce minimally. 2. Bisect one variable at a time (version, data, config, cache state). 3. Inspect boundaries (network, query plans, bundle, logs with request ids). 4. Fix root cause + regression test that fails without it.

Common hard bugs and first moves: hydration mismatch (server/client render diff — check dates/random/`window`), stale cache (which layer? Data/Router/CDN), race in effects (cleanup/deps), GPU leak (disposal), Turbo stale cache (undeclared inputs).

## Related

- [testing-debugging skill](../skills/testing-debugging/SKILL.md) · [performance README](../performance/README.md) · [security README](../security/README.md)
