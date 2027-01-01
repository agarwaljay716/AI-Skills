# Repository Analysis: drizzle-team/drizzle-orm

| Field | Value |
| --- | --- |
| GitHub URL | https://github.com/drizzle-team/drizzle-orm |
| Owner | Drizzle Team |
| Branch inspected | `main` (accessed 2027-01-01) |
| Availability | Active, not archived |
| License | Apache-2.0 |
| Primary languages | TypeScript |
| Category | Backend engineering |
| Related skills | [`database-engineering`](../../skills/database-engineering/SKILL.md), [`backend-engineering`](../../skills/backend-engineering/SKILL.md), [`api-development`](../../skills/api-development/SKILL.md) |

## Main purpose

Drizzle ORM is a TypeScript SQL ORM/query-builder hybrid: you define tables with a schema DSL, then write relational or SQL-like queries with full type inference — no code generation, no Rust engine, works serverful and edge/serverless.

## Verified observations

### Technology stack and structure

- Apache-2.0. Monorepo: `drizzle-orm/` (core: `src/{pg-core,mysql-core,sqlite-core,gel-core,...}` dialects + drivers `better-sqlite3`, `bun-sql`, `d1`, `libsql`, ...; verified `src/` listing includes `column.ts`, `column-builder.ts`, `alias.ts`, `batch.ts`, `casing.ts`, `entity.ts`, `errors.ts`, `logger.ts`, `migrator.ts`), `drizzle-kit/` (CLI migrations/introspection/studio), plus sibling schema-tool packages (`drizzle-arktype` etc. at root).

### Architecture

- **Schema DSL:** `pgTable('users', { id: serial().primaryKey(), email: varchar()... })` returns typed table objects; columns carry TS types, defaults, indexes — the schema *is* TypeScript, compiled by Drizzle Kit into SQL migrations.
- **Two query styles:** (1) SQL-like fluent builder (`db.select().from(users).where(eq(users.id,1))`) with relational `db.query.users.findMany({with:{posts:true}})` sugar via declared relations; (2) raw `sql` templates — parameterised by construction.
- **Driver/dialect matrix:** one core API over `pg-core`/`mysql-core`/`sqlite-core`/`gel-core` dialects with per-runtime drivers (node-postgres, Bun.sql, D1, libsql/Turso, Expo...) — serverless/edge-first packaging.
- **Drizzle Kit:** `generate` (schema→migration SQL/snapshots), `migrate`, `introspect/pull` (DB→schema), `studio` (data browser) — all driven from the same TS schema files.

### Implementation techniques and performance strategies

- Zero engine process: queries build SQL strings in-process and execute via the driver's prepared statements — cold starts stay tiny (edge-friendly).
- Type inference flows schema→query result without a generate step, so schema edits type-check immediately.
- `batch.ts` transaction batching for D1/edge drivers collapses round-trips.

### Security considerations

- Raw `sql` fragments must use placeholders (`sql`... ${param}` binds safely; string interpolation of user input does not) — the same discipline as Prisma raw queries. Proxy drivers (`mysql-proxy` etc.) forward SQL to a remote endpoint: authenticate that hop.

### Testing methodology

Per-dialect integration tests against real databases, type tests asserting inferred query results, and changelog-driven release notes (`changelogs/`).

## Design patterns discovered

- **Schema-as-code:** TypeScript definitions double as migrations input.
- **Dialect/driver split:** shared query core, pluggable execution.
- **Relational sugar over SQL core:** `db.query` compiles down to the same builder.

## Limitations and trade-offs

- Relational query ergonomics trail Prisma's for deep nested includes; complex joins read more like SQL.
- Migration correctness is your diff-review job (Kit generates SQL; you review/own it).
- Driver matrix breadth means edge runtimes have subtle transaction/batch differences.

## Lessons learned

1. Keep the ORM a thin typed layer over SQL: users who know SQL debug faster and tooling (explain plans) transfers.
2. No-generate type inference removes a whole drift class between schema edits and client types.
3. Dialect-core + driver-adapter split lets one API span node/edge/serverless.

## Practical applications

TypeScript APIs on Postgres/MySQL/SQLite (incl. edge/libSQL/D1) wanting SQL-transparent, engine-free ORM.

## Recommendations (our guidance, not upstream claims)

- Prefer builders; lint raw `sql` interpolation; review generated migrations in PRs; test against the real dialect (not an in-memory substitute) in CI.

## Important source links

- [README](https://github.com/drizzle-team/drizzle-orm/blob/main/README.md)
- [SECURITY.md](https://github.com/drizzle-team/drizzle-orm/blob/main/SECURITY.md)
- [drizzle-orm/src](https://github.com/drizzle-team/drizzle-orm/tree/main/drizzle-orm/src)
- [drizzle-kit](https://github.com/drizzle-team/drizzle-orm/tree/main/drizzle-kit)
