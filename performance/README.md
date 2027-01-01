# Performance

Budgets, measurements, and proven optimisations distilled from the 40 reference analyses. Rule zero: measure first (Web Vitals field data, bundle analyser, `EXPLAIN ANALYZE`, flame graphs), optimise, re-measure.

## Budgets (starting points — adjust per product, enforce in CI)

| Surface | Budget |
| --- | --- |
| Content page initial JS | < ~170 KB gzip |
| LCP | < 2.5 s (75th percentile, field) |
| INP | < 200 ms |
| CLS | < 0.1 |
| API p95 | Per-endpoint SLOs; watch p99 |
| CI build (PR) | Minutes, not tens — affected-only + cache |

## Proven techniques by domain

### Frontend / bundling
- Route/feature code-splitting; dynamic-import heavy libs (charts, editors, 3D) — Next.js/Vite analyses.
- Static-first + islands (Astro): zero JS by default pages.
- Tailwind incremental compilation + Rust scanner: per-candidate caching with full-build fallback — https://github.com/tailwindlabs/tailwindcss/blob/main/packages/tailwindcss/src/incremental.ts
- Vite Rolldown/OXC transforms; tree-shaken ESM subpath imports (Mantine/antd lessons).

### React runtime
- Transitions for non-urgent updates (lane model) — https://github.com/facebook/react/blob/main/packages/react-reconciler/src/ReactFiberLane.js
- Selector subscriptions + external stores (Zustand) instead of context cascades.
- React Compiler auto-memoisation over hand-tuned `useMemo` everywhere.

### Animation / 3D
- Transform/opacity only; one shared ticker (Motion frameloop / GSAP ticker); values outside render.
- R3F `frameloop="demand"`, capped DPR, instancing/merging, draw-call budgets (`renderer.info`) — https://github.com/pmndrs/drei/tree/master/src/core (AdaptiveDpr), https://github.com/mrdoob/three.js/tree/dev/src/core

### Backend / data
- Schema-compiled validation + serialisation at boot (Fastify/fast-json-stringify).
- Indexes on FKs/filter paths; cursor pagination; batched joins (no N+1); prepared statements.
- Connection pooling sized to DB capacity; compression + keep-alive.

### Build / CI
- Turborepo remote cache: hash files+env+lockfile+deps; declare `outputs`/`inputs`/`env` completely — https://github.com/vercel/turborepo/tree/main/crates/turborepo-cache
- Native toolchains (Biome single binary, Rolldown) over JS plugin stacks where possible.
- Lint caching keyed on (content, config) hashes (ESLint `--cache` model).

## Anti-patterns

- Optimising without numbers; memoising blindly; whole-library imports.
- Per-frame framework state; layout-property animation; unvirtualised long lists.
- Unbounded queries/lists; unindexed filters; string-built SQL.
- Under-declared cache inputs (stale artifacts) — caching must cover *all* inputs.

## Verification

- Lighthouse CI + bundle-size diffs on PRs; Web Vitals field monitoring.
- k6 load tests for hot endpoints; query-plan snapshots for critical queries.
- Benchmarks (`*.bench.ts`, cargo benches) for hot utilities — mirror reference repos.

## Related

- [performance-optimization skill](../skills/performance-optimization/SKILL.md) · [testing README](../testing/README.md)
