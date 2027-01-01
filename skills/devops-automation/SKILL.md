# Skill: devops-automation

## Skill description

Automate delivery safely: monorepo task graphs and caching (Turborepo), versioning/publishing (Changesets), lint/format toolchains (Biome/ESLint/Prettier), CI design (affected-only, pinned actions), preview/production deploys, and observability.

## When to activate

- Setting up CI/CD, monorepos, releases, or preview environments.
- Slow pipelines, flaky builds, or “works on my machine” drift.
- Choosing Biome vs ESLint+Prettier, or adding remote caching.

## Core concepts

- **Pipeline as data:** `turbo.json` tasks declare `dependsOn/inputs/outputs/env/cache`; the runner hashes *all* inputs (files+env+lockfile+deps) — anything undeclared is uncacheable or, worse, stale.
- **Affected-only CI:** filter to changed packages + dependents (`turbo --filter`, `turbo-ignore`); full builds are for nightly/main.
- **Release intent as files:** Changesets markdown per PR → computed release plan (semver + dependents propagation + changelogs) reviewed as a PR diff before publish.

## Technical explanations

### Turbo pipeline (minimal correct)

```json
{
  "$schema": "https://turbo.build/schema.json",
  "tasks": {
    "build": { "dependsOn": ["^build"], "outputs": ["dist/**", ".next/**"] },
    "test": { "dependsOn": ["build"], "inputs": ["src/**", "tests/**"] },
    "typecheck": { "cache": true },
    "lint": { "cache": true }
  }
}
```
Declare `env`/`globalEnv` for every var influencing output; cache lies when inputs are under-declared.

### Changesets flow

```bash
pnpm changeset        # write .changeset/*.md (intent)
pnpm changeset status # preview computed bumps incl. dependents
pnpm changeset version# (release PR) bumps versions + changelogs
pnpm changeset publish# publish with npm OIDC trusted publishing
```
CI gate: changed packages require a changeset (or explicit empty changeset).

### Toolchain choice

| Need | Choice |
| --- | --- |
| New JS/TS repo, want one fast binary | Biome (`biome check`/`ci`) |
| Custom rules/plugins, framework configs | ESLint (flat config) + Prettier |
| Formatting only, opinionated | Prettier |
| Mixed | Biome lint/format + ESLint only for remaining custom rules (document boundary) |

## Architecture patterns

- **Dogfooding:** Turborepo/Biome run on themselves; your templates should too (`create-turbo` examples).
- **Remote caching with scoped tokens:** per-environment `TURBO_TOKEN`; treat cache restorations as trusted build artifacts (protect cache integrity like code).
- **Preview per PR:** ephemeral environments from the same Docker/build definitions as prod; teardown automatically.
- **Pin everything:** Node/pnpm versions (`.nvmrc`, volta/corepack), CLI tools (Biome/Turbo versions), GitHub Actions by SHA.

## Practical implementation techniques

- Conventional commits + Changesets; generate changelogs from release plans, never hand-edit history.
- Monorepo hygiene: workspace catalogs for shared deps, `syncpack`-style version alignment, internal package publishing via Changesets linked groups.
- Env validation boots (fail fast); secrets via CI OIDC → cloud secret manager, never committed (gitleaks in CI).
- Observability hooks: build/test duration dashboards, cache-hit-rate alerts, flaky-test quarantine metrics.

## Best practices

- Main always green: short PRs, required checks, merge queue where available.
- Hermetic builds: no network in tests (fixtures/pinned assets), no time/random leakage.
- Rollback = previous artifact/image; DB changes expand-contract so code rollback stays possible.

## Common mistakes

- Turbo `outputs`/`env` under-declared → stale cache ships old code.
- Publishing with long-lived npm tokens instead of OIDC trusted publishing.
- Unpinned actions/tools → surprise breakage; `latest` tags in Dockerfiles.
- CI that runs everything on every PR (10-minute feedback loops kill quality).

## Performance considerations

- Cache-hit rate is the KPI: monitor Turbo cache hits, Biome daemon/parallelism, pnpm store reuse on runners.
- Shard long e2e suites; parallelise package pipelines; prune Docker layers.

## Security considerations

- Supply-chain: pin actions, audit deps, sign artifacts where feasible, scope CI tokens per job (least privilege), protect branches/tags.
- Secrets scanning (gitleaks), dependency audit gates, cache-poisoning awareness for remote caches.

## Testing guidance

- Pipeline self-tests: `turbo build` dry-run/filter tests, changeset status fixtures, workflow linting (actionlint/zizmor-style).
- Smoke-test previews (health endpoints, critical journey) before merge/promotion.

## Relevant GitHub references

- Turborepo: https://github.com/vercel/turborepo — [analysis](../../repositories/developer-tools/turborepo.md)
- Changesets: https://github.com/changesets/changesets — [analysis](../../repositories/developer-tools/changesets.md)
- Biome: https://github.com/biomejs/biome — [analysis](../../repositories/developer-tools/biome.md)
- ESLint: https://github.com/eslint/eslint — [analysis](../../repositories/developer-tools/eslint.md)
- Prettier: https://github.com/prettier/prettier — [analysis](../../repositories/developer-tools/prettier.md)
- VS Code build/release engineering: https://github.com/microsoft/vscode — [analysis](../../repositories/developer-tools/vscode.md)

## Further learning resources

- [`architecture-patterns/backend-architectures.md`](../../architecture-patterns/backend-architectures.md), Turbo/Changesets/Biome docs.
