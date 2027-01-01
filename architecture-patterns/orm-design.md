# ORM Design — Prisma vs Drizzle vs Database-Driven APIs

Distilled from verified analyses of Prisma, Drizzle, Supabase, and Hasura. All four are “type-safe data access” but encode very different philosophies.

## Comparison

| Dimension | Prisma | Drizzle | Supabase (PostgREST+RLS) | Hasura |
| --- | --- | --- | --- | --- |
| Schema source | `schema.prisma` DSL | TypeScript tables | Live Postgres schema | Live Postgres schema |
| Client | Generated (engine in Rust) | None (inferred from TS) | Generated types from OpenAPI | GraphQL introspection types |
| Query style | Fluent delegates + `include/select` | SQL builder + relational sugar | REST/JS client over PostgREST | GraphQL selection → one SQL statement |
| Migrations | `prisma migrate` (engine diff) | Drizzle Kit generate/migrate (review SQL) | SQL migrations + CLI | Metadata + migrations (CLI/console) |
| Runtime | Native/wasm engine process or lib | In-process SQL strings via driver | Separate PostgREST service | Haskell engine service |
| Edge/serverless | Wasm/edge targets exist | Excellent (no engine) | Hosted/edge functions | Server-based |
| AuthZ enforcement | App/service layer (your code) | App/service layer (your code) | RLS policies in DB | Compiled row/column permissions |
| Lock-in | Schema DSL + engine | TS schema portable SQL | Postgres standard SQL (portable) | Postgres + Hasura metadata |

## Verified observations

### Prisma (prisma/orm)
Schema-first: one `.prisma` file drives generated typed client, migrations, introspection. Rust engines plan/execute queries; fluent API parameterises everything; `select` projects columns in-engine; `include` batches joins. Extensions wrap the client. Costs: engine/binary deploy complexity (serverless targets), per-DB semantic differences, repo rename + major churn (`schema.prisma` → layered packages).

### Drizzle
Schema-as-TypeScript: `pgTable(...)` + column builders; two query styles (SQL builder, relational `db.query`). No codegen → schema edits type-check instantly; no engine → cold starts tiny on edge (D1/libsql/Bun). Costs: you review generated migration SQL; relational ergonomics for deep nesting trail Prisma; driver matrix differences (transactions/batching) need per-runtime testing.

### Supabase
Postgres is the backend: RLS policies + views/triggers/functions define security; PostgREST auto-exposes REST under caller JWT; types generated from OpenAPI. Strength: authorisation enforced for every access path by the database. Costs: RLS policy complexity; `service_role` bypass handling; self-hosting stack weight.

### Hasura
Introspection-as-API: tracked tables become GraphQL CRUD/subscriptions automatically; role permissions compile to SQL predicates; Actions add typed custom logic. Strength: one SQL statement per GraphQL query (no resolver N+1 by construction). Costs: Postgres-first depth; permission modelling care; v2→v3/DDN is re-platforming.

## Decision rules

1. **TS backend, want maximal type safety + managed migrations, standard Node hosting → Prisma.**
2. **Edge/serverless, SQL transparency, no-engine cold starts → Drizzle.**
3. **Want DB-enforced authZ + instant REST/Realtime/Auth/Storage → Supabase (RLS-first).**
4. **Want instant GraphQL over existing Postgres with compiled permissions → Hasura.**
5. **Mixed:** Drizzle/Prisma for service data access + RLS-enabled Supabase/Hasura for client-facing APIs is a legitimate composition — keep one writer per table domain.

## Shared principles (all four teach the same lessons)

- Schema is the contract; generate types/migrations/docs from it; review migration SQL in PRs.
- Parameterise by construction (builders/fluent APIs); ban string-built SQL in lint.
- Push joins/batch-selection into the engine/query (avoid N+1 by design, not by vigilance).
- Encode authorisation as close to the data as possible (RLS/permissions > per-endpoint checks).
- Test against the real dialect (migrations, RLS, plans) — in-memory substitutes lie.

## Related

- [Prisma analysis](../repositories/backend/prisma.md) · [Drizzle analysis](../repositories/backend/drizzle-orm.md) · [Supabase analysis](../repositories/backend/supabase.md) · [Hasura analysis](../repositories/backend/hasura.md) · [database-engineering skill](../skills/database-engineering/SKILL.md)
