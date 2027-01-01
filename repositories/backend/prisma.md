# Repository Analysis: prisma/prisma (now prisma/orm)

| Field | Value |
| --- | --- |
| GitHub URL | https://github.com/prisma/prisma (redirects to https://github.com/prisma/orm) |
| Owner | Prisma |
| Branch inspected | `orm` (accessed 2027-01-01; listed repo default branch now resolves to `prisma/orm`) |
| Availability | Active, not archived — listed URL redirects to `prisma/orm` (verified via GitHub API) |
| License | Apache-2.0 |
| Primary languages | TypeScript, Rust |
| Category | Backend engineering |
| Related skills | [`database-engineering`](../../skills/database-engineering/SKILL.md), [`backend-engineering`](../../skills/backend-engineering/SKILL.md), [`api-development`](../../skills/api-development/SKILL.md) |

## Main purpose

Prisma is a TypeScript ORM/toolkit: a declarative Prisma schema (datamodel) generates a type-safe client, migrations, and introspection across SQL/NoSQL databases, with query/migration engines in Rust.

## Verified observations

### Technology stack and structure

- Apache-2.0. Repo renamed: GitHub API resolves `prisma/prisma` → `prisma/orm` (default branch `orm`, verified) — old links redirect. Monorepo layers (verified): `packages/{0-config,0-shared,1-framework,2-sql-family,2-mongo-family,2-document,3-extensions,3-targets,9-public}` plus Rust engines in-repo, `.gitleaksignore`, `ARCHITECTURE.md`, `AGENTS.md`. Examples include `prisma-8-demo-*` and `bundle-size`.
- Client generation pipeline lives across framework/sql-family packages; `packages/9-public` holds the public `@prisma/client` surface.

### Architecture

- **Schema-first model:** `schema.prisma` (datasource, generator, models/enums) is the single source of truth; `prisma generate` emits a typed client, `prisma migrate` diffs schema→SQL migrations, `prisma db pull` introspects DB→schema.
- **Engine split:** Rust engines (query compiler, migration engine, schema parser — `ARCHITECTURE.md` maps the crates) execute queries; the JS client binds them per-platform (`3-targets` packages: node, edge/workerd, wasm adapters).
- **Fluent query API:** model delegates (`prisma.user.findMany({where,include,select})`) compile to engine queries; `$queryRaw`/`$executeRaw` escape hatches remain SQL-parameterised. Extensions (`3-extensions`) wrap the client for cross-cutting behaviour.

### Implementation techniques and performance strategies

- Prepared statements + engine-side query planning keep SQL injection structurally impossible on the fluent path (bound parameters).
- Field selection (`select`) projects columns in-engine, avoiding over-fetching; `include` joins are batched to avoid N+1.
- Binary/wasm engine targets keep edge runtimes viable.

### Security considerations

- `$queryRaw` with template literals is parameterised, but string-built raw SQL is the classic footgun — lint against it. Connection URLs carry credentials: env-only, never committed (`.gitleaksignore` discipline in-repo).

### Testing methodology

Extensive package tests (Rust engine tests + JS integration suites against real databases in CI matrices), `examples/*-demo` runnable smoke apps, and type tests for generated clients (verified layout). `ARCHITECTURE.md` is the maintainer map.

## Design patterns discovered

- **Schema as contract:** one declarative file drives types, SQL, migrations, docs.
- **Engine/client split:** native engines, typed JS façade, per-target adapters.
- **Extensions as middleware:** wrap delegates without forking the client.

## Limitations and trade-offs

- Migration and query semantics differ subtly per database (Postgres/MySQL/SQLite/Mongo/SQLServer/Cockroach); lowest-common-denominator features bite.
- Generated client + engines add install/deploy complexity (binary targets in serverless).
- The repo rename (`prisma`→`orm`) + major-version churn punish stale blog-post APIs.

## Lessons learned

1. Make the schema file the contract and generate everything else (types, migrations, docs).
2. Push query planning into a native engine; keep the JS side a thin typed façade.
3. Introspect before you migrate: `db pull`/`migrate diff` beats hand-written drift notes.

## Practical applications

TypeScript backends needing type-safe DB access + migrations across relational DBs (and Mongo) with one API.

## Recommendations (our guidance, not upstream claims)

- Use fluent queries + `select`; ban string-built raw SQL in lint; test migrations against a real DB in CI; pin engine targets per deploy environment.

## Important source links

- [ARCHITECTURE.md](https://github.com/prisma/orm/blob/orm/ARCHITECTURE.md)
- [README.md](https://github.com/prisma/orm/blob/orm/README.md)
- [packages/9-public](https://github.com/prisma/orm/tree/orm/packages/9-public)
- [packages/2-sql-family](https://github.com/prisma/orm/tree/orm/packages/2-sql-family)
- [examples](https://github.com/prisma/orm/tree/orm/examples)
