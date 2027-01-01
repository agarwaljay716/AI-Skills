# Skill: performance-optimization

## Skill description

Make applications measurably fast: budget bundles and Web Vitals, compile-time optimisation (tree-shaking, schema-codegen serialisers, incremental compilers), runtime discipline (transform-only animation, selector subscriptions, connection pooling), and measurement-first workflows.

## When to activate

- Slow pages, jank, large bundles, cold-start pain, or CI/build slowness.
- Choosing libraries by cost (Motion tiers, chart/3D deps) or setting perf budgets.
- Monorepo builds taking minutes (Turbo caching, Vite/Rolldown/OXC).

## Core concepts

- **Measure, then optimise, then re-measure:** Lighthouse/Web Vitals (field data), bundle analysers, database `EXPLAIN`, flame graphs. Every optimisation without a before/after number is superstition.
- **Budgets are architecture:** initial JS, LCP, INP, CLS, p95 API latency, CI duration — enforced in CI, not vibes.
- **Move work earlier/cheaper:** compile validators/serializers at boot (Fastify), incremental compilation at the unit of change (Tailwind candidates), native scanners (Rust) for hot loops.

## Technical explanations

### Frontend budget gates (example CI)

```yaml
- run: pnpm build
- run: pnpx bundlesize --config bundlesize.config.json # fail if initial JS > budget
- run: pnpx lighthouse-ci --assert budgets # LCP/INP/CLS thresholds vs lab proxies
```

### Animation/runtime rules

- Animate `transform`/`opacity` only; drive 60fps values outside framework renders (MotionValues, GSAP ticker, `useFrame` refs).
- Selector subscriptions (Zustand) prevent whole-tree re-renders; memoise only measured hot paths (or adopt React Compiler).

### Backend rules

- Prepared statements + indexes on filter paths; cursor pagination; no N+1 (batch joins/dataloaders).
- Schema-compiled serialisation; connection pools sized to DB; compression/keep-alive.

### Build rules

- Turbo remote cache + correct `inputs/outputs/env`; Vite/Rolldown + OXC transforms; avoid barrel imports of heavy libs (import subpaths).

## Architecture patterns

- **Incremental with safe fallback:** Tailwind's model — cache per-candidate output, detect unhandled cases, fall back to full build. Correctness first, speed second, visibly.
- **Native hot paths:** Rust scanner/analyser (Tailwind oxide, Biome, Turbo) or WASM where JS is the bottleneck; keep public APIs in the host language.
- **Code-splitting by route/feature/async tier:** route lazies, `import()` for editors/charts/3D, Motion mini/async tiers, GSAP plugin scoping.
- **Static-first delivery:** SSG/CDN for content, islands for interactivity (Astro), demand-rendered canvases (R3F `frameloop="demand"`).

## Practical implementation techniques

- Images/fonts: responsive formats, explicit dimensions, preload critical only, `font-display:swap`.
- Lists: virtualise > ~200 rows; images `loading="lazy"` below fold.
- Fonts/libs: self-host + subset; pin versions; audit with bundle analyser per release.
- DB: indexes for every FK/filter, `EXPLAIN ANALYZE` in PRs for slow queries, pool tuning.

## Best practices

- Perf budgets in CI per route/app; regressions block merges like failing tests.
- Real-device lab: Moto G-class CPU/network throttling for frontend; low-end GPU profile for 3D.
- Cache headers/ETags deliberate: immutable hashed assets, short TTL HTML, CDN rules per content type.

## Common mistakes

- Optimising by intuition (premature memoisation, micro-opts) while images/fonts/queries dominate.
- Whole-library imports; unvirtualised lists; per-frame React state.
- Caching without invalidation/TTL design (stale data incidents).
- Ignoring third-party scripts (tags/analytics) — measure total page weight incl. vendors.

## Performance considerations (per domain)

| Domain | Highest-leverage moves |
| --- | --- |
| Web pages | Less JS (islands/static), image/font discipline, route splitting |
| React apps | Compiler/transitions, selector stores, virtualisation |
| APIs | Schema-codegen, indexes, pooling, pagination caps |
| Builds/CI | Turbo remote cache, affected-only filtering, native tools (Biome/Vite) |
| 3D | Instancing/merging, DPR caps, demand frameloop, draw-call budgets |

## Security considerations

- Perf shortcuts that bypass validation/serialisation schemas reintroduce vulnerabilities — keep contracts, make them fast instead.

## Testing guidance

- Lighthouse CI + Web Vitals field monitoring; bundle-size diffs on PRs.
- Backend load tests (k6) on hot endpoints; query-plan snapshots.
- Benchmark suites upstream-style (`*.bench.ts`, cargo benches) for hot utilities.

## Relevant GitHub references

- Tailwind incremental compiler: https://github.com/tailwindlabs/tailwindcss — [analysis](../../repositories/frontend/tailwindcss.md)
- Vite Rolldown/OXC: https://github.com/vitejs/vite — [analysis](../../repositories/frontend/vite.md)
- Biome (Rust toolchain): https://github.com/biomejs/biome — [analysis](../../repositories/developer-tools/biome.md)
- Turborepo caching: https://github.com/vercel/turborepo — [analysis](../../repositories/developer-tools/turborepo.md)
- Fastify serialisation: https://github.com/fastify/fastify — [analysis](../../repositories/backend/fastify.md)

## Further learning resources

- [`performance/README.md`](../../performance/README.md), web.dev/Vitals, database internals (indexes/locking/explain).
