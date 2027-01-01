# Repository Analysis: vercel/turborepo

| Field | Value |
| --- | --- |
| GitHub URL | https://github.com/vercel/turborepo |
| Owner | Vercel |
| Branch inspected | `main` (accessed 2027-01-01) |
| Availability | Active, not archived |
| License | MIT |
| Primary languages | Rust, TypeScript |
| Category | Developer tools and engineering |
| Related skills | [`devops-automation`](../../skills/devops-automation/SKILL.md), [`software-architecture`](../../skills/software-architecture/SKILL.md), [`performance-optimization`](../../skills/performance-optimization/SKILL.md) |

## Main purpose

Turborepo is a high-performance monorepo build system (Rust core `turbo` binary + JS packages): task graphs from `turbo.json` pipeline definitions, content-hash caching (local + remote), parallel execution respecting dependency order, and affected-package filtering for CI.

## Verified observations

### Technology stack and structure

- Layout: `crates/` (Rust workspace: `turbo`, `turborepo-{cache,api-client,auth,globwalk,repository,build-info,telemetry,analytics,archive,...}` — verified subset incl. `globwalk`, `pidlock`, `turbopath`), `packages/{turbo,create-turbo,turbo-gen,turbo-codemod,eslint-plugin-turbo,turbo-ignore,...}` (verified), `examples/{basic,design-system,kitchen-sink,with-changesets,with-docker,...}` (verified), `AGENTS.md`.

### Architecture

- **Task graph engine (`crates/turbo`):** reads workspace package graph (`turborepo-repository` — pnpm/yarn/npm workspaces) + `turbo.json` `tasks` (dependsOn `^build`, `inputs`, `outputs`, `env`, `cache`) → topological DAG executed with bounded concurrency (`turbo run build`).
- **Content-addressed caching (`turborepo-cache`):** task hash = package files (globwalk-filtered), env vars, deps' hashes, command — cache hits restore `outputs` locally or from Remote Cache (API client + auth crates); lockfiles feed the hash (lockfile-aware invalidation).
- **Filtering:** `--filter=...` selects package/subgraph (with `...pkg` dependents syntax); `turbo-ignore` (package) decides in GitHub/Vercel CI whether a package changed enough to build at all.
- **Generators/codemods:** `turbo-gen` scaffolds packages/actions from templates; `turbo-codemod` migrates `pipeline`→`tasks` and config shapes mechanically.

### Implementation techniques and performance strategies

- Remote cache turns CI builds into downloads: hash inputs once (Rust globwalk), restore outputs everywhere — build cost moves off the critical path.
- Parallel DAG execution with `dependsOn ^` runs independent packages concurrently while respecting topology.
- Lockfile hashing means dependency changes invalidate exactly the affected subgraph.

### Security considerations

- Remote cache auth (`turborepo-auth`, `TURBO_TOKEN`) and cache-hit integrity are trust boundaries: use scoped tokens per CI environment and treat cache restorations as code execution (outputs are build artifacts) — private cache/SAML plans exist upstream for enterprises.

### Testing methodology

Rust unit/integration tests per crate, JS package tests, example apps (`examples/*`) as integration fixtures, Turborepo's own repo runs through Turbo (dogfooding) with `turbo.json` at root.

## Design patterns discovered

- **Pipeline-as-data:** `turbo.json` declares the task graph; the binary schedules it.
- **Hash-everything caching:** inputs+env+deps+lockfile = cache key.
- **Filter-based CI:** build only affected subgraphs.

## Limitations and trade-offs

- Pipeline misconfiguration (missing `outputs`/`inputs`) silently defeats caching — the #1 adoption bug.
- Env-var declaration (`env`/`globalEnv`) is easy to under-declare → stale-cache bugs.
- Remote cache is a hosted-service dependency (or self-host complexity) for teams.

## Lessons learned

1. Cache key must cover *all* inputs (files, env, lockfile, dependency hashes) or caching lies.
2. Declare task outputs explicitly; undeclared outputs are uncacheable by design.
3. Run the tool on itself (dogfooding) — Turborepo builds Turborepo.

## Practical applications

JS/TS monorepos (design systems, app fleets) needing fast parallel builds + CI caching, incl. Vercel deploys.

## Recommendations (our guidance, not upstream claims)

- Start from `examples/basic`, declare `outputs`/`env` meticulously, and enable remote caching in CI from day one.

## Important source links

- [README.md](https://github.com/vercel/turborepo/blob/main/README.md)
- [AGENTS.md](https://github.com/vercel/turborepo/blob/main/AGENTS.md)
- [crates/turbo](https://github.com/vercel/turborepo/tree/main/crates/turbo)
- [crates/turborepo-cache](https://github.com/vercel/turborepo/tree/main/crates/turborepo-cache)
- [packages/turbo-gen](https://github.com/vercel/turborepo/tree/main/packages/turbo-gen)
- [examples/basic](https://github.com/vercel/turborepo/tree/main/examples/basic)
