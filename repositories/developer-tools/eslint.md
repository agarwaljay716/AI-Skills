# Repository Analysis: eslint/eslint

| Field | Value |
| --- | --- |
| GitHub URL | https://github.com/eslint/eslint |
| Owner | ESLint (OpenJS Foundation) |
| Branch inspected | `main` (accessed 2027-01-01) |
| Availability | Active, not archived |
| License | MIT |
| Primary languages | JavaScript |
| Category | Developer tools and engineering |
| Related skills | [`devops-automation`](../../skills/devops-automation/SKILL.md), [`testing-debugging`](../../skills/testing-debugging/SKILL.md), [`software-architecture`](../../skills/software-architecture/SKILL.md) |

## Main purpose

ESLint is the pluggable JavaScript/TypeScript linter: a core linter (`lib/linter`) running rules over ESTree ASTs with scope analysis, a flat-config system (`lib/config`), CLI engine, language plugins (JS/JSX/TS via parsers), and the RuleTester harness for rule authors.

## Verified observations

### Technology stack and structure

- Repo layout: `lib/{linter,config,cli-engine,languages,rules,services,shared,types,rule-tester}` (verified), `packages/{js,eslint-config-eslint}`, `Makefile.js` task runner, `AGENTS.md`. Rules live one-per-file in `lib/rules/*.js` (~300 rules).

### Architecture

- **Core linter pipeline (`lib/linter/`):** parse (espree/typescript-eslint parser via `languages/`) → scope analysis → traversal emitting AST events → rules subscribe to node selectors; fixes collected per-pass (bounded fix passes, conflict-aware via the source-code fixer in `lib/linter/`).
- **Flat config (`lib/config/`):** `eslint.config.js` array of config objects matched by `files` globs; `config-api.js` + flat-config schema validate/normalise; legacy `.eslintrc` supported via migration tooling. `lib/services` hosts parser services (type-aware linting bridges).
- **Rule ecosystem:** built-in `lib/rules/` plus external npm plugins; `lib/rule-tester` provides `RuleTester` (valid/invalid cases incl. output assertions) used by every rule's tests.
- **CLI engine (`lib/cli-engine/`, `lib/cli.js`):** file enumeration (ignore handling), caching (`--cache` keyed on config+content), formatters (`lib/shared/formatters`), `--fix`, and machine-readable outputs (JSON/SARIF).

### Implementation techniques and performance strategies

- Caching keyed on file hash + config hash skips unchanged files in CI.
- Selector-based traversal (esquery) lets rules subscribe narrowly instead of walking the whole AST per rule.
- Fix-application merges non-overlapping edits per pass and re-lints, converging safely.

### Security considerations

- ESLint loads arbitrary JS config/plugins from the repo being linted — running it on untrusted code executes their code (documented risk); CI should lint with pinned config and no `--fix` on untrusted PRs.

### Testing methodology

Unit tests mirroring `lib/` (`tests/lib/linter`, `tests/lib/rules` per rule), RuleTester snapshot/output assertions, type tests (`lib/types`), and `Makefile.js` lint/docs/build targets.

## Design patterns discovered

- **Evented AST traversal:** rules as selector subscribers over one shared walk.
- **Config-as-code with schema validation:** flat config objects, glob-scoped.
- **Fix-loop convergence:** apply non-conflicting edits, re-run, repeat bounded times.
- **RuleTester contract:** every rule ships valid/invalid/output cases.

## Limitations and trade-offs

- Flat-config migration from legacy `.eslintrc` is the main modernisation cost (shared configs are now functions).
- Type-aware rules need parser services + TS program — slower and fussier than syntax-only rules.
- Plugin ecosystem variance (rule quality/maintenance) is an audit burden.

## Lessons learned

1. Let rules subscribe to AST events/selectors; one traversal serves hundreds of checks.
2. Ship a RuleTester-style harness so rule authors prove valid/invalid/fixed-output behaviour.
3. Cache by (content hash, config hash) — the cheapest CI speed-up there is for linters.

## Practical applications

JavaScript/TypeScript code-quality gates in every JS ecosystem (often via Biome-compatible subsets or framework wrappers).

## Recommendations (our guidance, not upstream claims)

- Adopt flat config, enable caching in CI, prefer type-aware rules only where they catch real bugs, and audit plugins like dependencies.

## Important source links

- [README.md](https://github.com/eslint/eslint/blob/main/README.md)
- [AGENTS.md](https://github.com/eslint/eslint/blob/main/AGENTS.md)
- [lib/linter](https://github.com/eslint/eslint/tree/main/lib/linter)
- [lib/config](https://github.com/eslint/eslint/tree/main/lib/config)
- [lib/rules](https://github.com/eslint/eslint/tree/main/lib/rules)
- [lib/rule-tester](https://github.com/eslint/eslint/tree/main/lib/rule-tester)
- [lib/cli.js](https://github.com/eslint/eslint/blob/main/lib/cli.js)
