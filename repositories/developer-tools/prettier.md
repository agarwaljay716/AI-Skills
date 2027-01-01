# Repository Analysis: prettier/prettier

| Field | Value |
| --- | --- |
| GitHub URL | https://github.com/prettier/prettier |
| Owner | Prettier |
| Branch inspected | `main` (accessed 2027-01-01) |
| Availability | Active, not archived |
| License | MIT |
| Primary languages | JavaScript |
| Category | Developer tools and engineering |
| Related skills | [`devops-automation`](../../skills/devops-automation/SKILL.md), [`testing-debugging`](../../skills/testing-debugging/SKILL.md), [`performance-optimization`](../../skills/performance-optimization/SKILL.md) |

## Main purpose

Prettier is an opinionated code formatter: it parses source (JS/TS/Flow/CSS/HTML/JSON/Markdown/YAML/GraphQL…) into language-specific ASTs, prints with a Wadler-style document algebra (`src/document`), and applies minimal, config-light style rules — formatted output is the specification.

## Verified observations

### Technology stack and structure

- Yarn monorepo: `src/{document,language-js,language-css,language-html,language-graphql,language-handlebars,cli,config,common,experimental-cli}` (verified core dirs), `src/index.js`/`index.cjs` public API, `bin/` CLI, `benchmarks/`, `packages/{plugin-oxc,plugin-yuku}` (next-gen parsers).

### Architecture

- **Document algebra (`src/document/`):** printers emit docs (`group`, `indent`, `line`, `softline`, `hardline`, `fill`, `ifBreak`) — a Wadler algorithm fitting groups to `printWidth` with ribbon-width heuristics; the printer core is language-agnostic and reused by every language printer.
- **Per-language pipelines:** `language-js/` (parse via babel/typescript/flow parsers, `print/`, `comments/`, `semicolon/`, `parentheses/` modules handling comment attachment + required-parens logic), similarly `language-css/html/graphql` with own printers sharing the doc IR.
- **Comment attachment:** `language-js/comments/` + `src/common` handle leading/trailing/dangling comments — the historically hardest formatter problem — with dedicated handlers per node type.
- **Plugin API:** external plugins contribute languages/printers/parsers; `packages/plugin-oxc` demonstrates plugging a Rust parser (OXC) into the same printer pipeline.

### Implementation techniques and performance strategies

- `printWidth` fitting with group breaking is near-linear per file in practice; doc IR keeps repeat formats fast.
- Experimental CLI (`src/experimental-cli/`) + OXC plugin chase native-parser speed (parse is the bottleneck at scale).
- Idempotency is a tested invariant: format(format(x)) === format(x) via `massage-ast` comparisons in tests.

### Security considerations

- Prettier parses but never executes target code; risk is config/plugin loading (`.prettierrc` JS configs execute) — pin config in CI and treat plugin installs as dependencies. Ensure `.prettierignore` excludes generated/secrets-adjacent files appropriately.

### Testing methodology

Snapshot test suites per language (`tests/format/**` with `run_spec` fixtures: input + snapshot output), AST-massage equality checks proving format preserves semantics, CLI tests, and benchmarks (`benchmarks/`).

## Design patterns discovered

- **Doc IR (Wadler algebra):** layout as composable data, one printer engine for all languages.
- **Opinionated minimal config:** style encoded in the printer, not user options.
- **AST-massage equivalence:** formatting must not change semantics — tested mechanically.

## Limitations and trade-offs

- Opinionated style cannot fit every house style (that is the point, but migration is cultural).
- Comment attachment edge cases are perennial bugs; printers need per-node handlers.
- JS-first performance ceiling motivated the experimental Rust-parser plugins.

## Lessons learned

1. Format via a document IR with width-fitting groups — layout policy separates cleanly from syntax.
2. Prove formatters semantics-preserving with AST-massage tests, not eyeballs.
3. Keep config surface tiny; encode taste in the tool so teams stop debating it.

## Practical applications

Repo-wide consistent formatting for JS/TS/CSS/HTML/JSON/Markdown in editor + CI (`--check`).

## Recommendations (our guidance, not upstream claims)

- Adopt defaults, commit `.prettierignore` thoughtfully, run `--check` in CI, and let format-on-save end style debates.

## Important source links

- [README.md](https://github.com/prettier/prettier/blob/main/README.md)
- [src/document](https://github.com/prettier/prettier/tree/main/src/document)
- [src/language-js](https://github.com/prettier/prettier/tree/main/src/language-js)
- [src/index.js](https://github.com/prettier/prettier/blob/main/src/index.js)
- [packages/plugin-oxc](https://github.com/prettier/prettier/tree/main/packages/plugin-oxc)
