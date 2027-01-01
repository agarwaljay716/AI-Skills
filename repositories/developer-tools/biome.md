# Repository Analysis: biomejs/biome

| Field | Value |
| --- | --- |
| GitHub URL | https://github.com/biomejs/biome |
| Owner | Biome |
| Branch inspected | `main` (accessed 2027-01-01) |
| Availability | Active, not archived |
| License | Apache-2.0 (MIT via `packages/@biomejs` wrappers) |
| Primary languages | Rust, TypeScript (JS API) |
| Category | Developer tools and engineering |
| Related skills | [`devops-automation`](../../skills/devops-automation/SKILL.md), [`testing-debugging`](../../skills/testing-debugging/SKILL.md), [`performance-optimization`](../../skills/performance-optimization/SKILL.md) |

## Main purpose

Biome is a Rust-based toolchain combining formatter + linter (JS/TS/JSX, JSON, CSS, GraphQL, HTML-adjacent) in one fast binary, designed as a single-command replacement for ESLint+Prettier-style setups with speed and low configuration as goals.

## Verified observations

### Technology stack and structure

- Cargo workspace: `crates/biome_{cli,formatter,analyze,parser/*,syntax/*,configuration,diagnostics,fs,glob,...}` (verified extensive crate list incl. `biome_css_*`, `biome_graphql_*`, `biome_json_*`, `biome_js_*` families), `packages/@biomejs/` (npm distribution incl. native binaries), `AGENTS.md`, `.biome.json` self-config.

### Architecture

- **Parser→syntax-tree→analyser/formatter pipeline:** per-language crates (`biome_js_parser`, `biome_js_syntax` — rowan-style green trees) feed `biome_analyze` (lint rules as visitors over CST with semantic model `biome_js_semantic`) and `biome_formatter` (document IR printer shared across languages).
- **Configuration system:** `biome_configuration` + macros generate typed config (`biome.json`) with JSON-schema export; overrides/includes per-file globs (`biome_glob`, ignore-style matching) scope rules.
- **CLI as orchestrator:** `biome_cli` runs lint/format/check/ci commands in parallel over traversed files (`biome_fs`), with daemon/watch modes and LSP server sharing the same analyser.
- **Native distribution:** `packages/@biomejs/cli-*` ship per-platform binaries; the JS API embeds the native core.

### Implementation techniques and performance strategies

- Rust single-binary speed: no Node startup/JIT warmup, parallel file traversal, incremental analysis caching in LSP/daemon modes.
- One config + one binary replaces ESLint+Prettier+plugin glue, deleting a dependency class from JS repos.
- Formatter document IR reuses layout logic across JS/CSS/JSON/GraphQL, keeping output styles coherent.

### Security considerations

- Biome loads project config (`biome.json`) and JS plugins (experimental) — treat cloned repos' configs/plugins as code: CI should run `--write`-less `ci` mode and pin the Biome version. No network calls in core lint/format paths.

### Testing methodology

Snapshot tests per rule/formatter (`biome_formatter_test`, spec tests with `.test.*` fixtures), conformance suites against Prettier (`packages/prettier-compare`), CLI integration tests, and benchmarks (`biome_bench_utils`).

## Design patterns discovered

- **Rust compiler-crate decomposition:** parser/syntax/semantic/analyser/formatter as separately testable crates.
- **Green-tree CST:** lossless trees enable safe fixes/formatting.
- **One binary, many languages:** shared IR + diagnostics (`biome_diagnostics`, `biome_console`).

## Limitations and trade-offs

- ESLint plugin ecosystem (custom rules) is not 1:1 — migration needs rule mapping; exotic frameworks support varies by release.
- JS-plugin extensibility is newer than ESLint's; heavy custom-rule shops may stay.
- As a huge Rust workspace, contributor onboarding needs the crate map in `AGENTS.md`.

## Lessons learned

1. Implement lint/format as compiler phases over lossless trees — fixes, formatting, and LSP then share one analysis.
2. Ship per-platform native binaries via npm wrappers for zero-install speed in JS ecosystems.
3. Conformance-compare against the incumbent (Prettier) fixture-by-fixture to earn migration trust.

## Practical applications

JS/TS monorepos wanting fast, unified lint+format (+imports organisation) without ESLint/Prettier plugin sprawl.

## Recommendations (our guidance, not upstream claims)

- Adopt via `biome init` + migrate from ESLint/Prettier configs; keep a rule-mapping checklist; pin the binary version in CI.

## Important source links

- [README.md](https://github.com/biomejs/biome/blob/main/README.md)
- [AGENTS.md](https://github.com/biomejs/biome/blob/main/AGENTS.md)
- [crates/biome_analyze](https://github.com/biomejs/biome/tree/main/crates/biome_analyze)
- [crates/biome_formatter](https://github.com/biomejs/biome/tree/main/crates/biome_formatter)
- [crates/biome_cli](https://github.com/biomejs/biome/tree/main/crates/biome_cli)
- [packages/@biomejs](https://github.com/biomejs/biome/tree/main/packages/@biomejs)
