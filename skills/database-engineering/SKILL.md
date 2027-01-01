# Skill: database-engineering

## Skill description

Model, query, migrate, and operate relational data safely: schema design, Prisma vs Drizzle trade-offs, RLS/permissions, indexes, transactions, N+1 elimination, and migration safety (expand-contract).

## When to activate

- Designing schemas, choosing Prisma/Drizzle/raw SQL, writing migrations.
- Slow queries, N+1s, lock contention, or data-leak bugs (RLS).
- Multi-tenancy, soft deletes, audit trails, or read scaling.

## Core concepts

- **Schema is the contract:** Prisma schema file or Drizzle TS schema both generate types + migrations; one source of truth, reviewed in PRs.
- **ORM philosophies:** Prisma (schema-first, Rust engine, generated client, batteries incl. migrations) vs Drizzle (schema-as-TS, SQL-transparent builder, no engine, edge-friendly) — see [`architecture-patterns/orm-design.md`](../../architecture-patterns/orm-design.md).
- **Authorisation in the DB:** Postgres RLS policies / Hasura compiled filters enforce row access for *every* path (REST, SQL, realtime).

## Technical explanations

### Drizzle schema + query

```ts
export const posts = pgTable('posts', {
  id: serial('id').primaryKey(),
  authorId: integer('author_id').notNull().references(() => users.id),
  title: text('title').notNull(),
}, (t) => [index('posts_author_idx').on(t.authorId)]);

const rows = await db.query.posts.findMany({
  where: eq(posts.authorId, userId),
  with: { author: true }, // batched join, no N+1
  limit: 20, offset: 0,
});
```

### Prisma equivalent

```prisma
model Post {
  id Int @id @default(autoincrement())
  authorId Int
  author User @relation(fields: [authorId], references: [id])
  @@index([authorId])
}
```
`prisma.post.findMany({ where: { authorId }, include: { author: true }, take: 20 })` — engine batches relations.

### RLS policy (Postgres/Supabase)

```sql
alter table posts enable row level security;
create policy "own posts" on posts
  for select using (author_id = auth.uid());
```
Test policies as multiple users in CI — a missing policy is a data leak, not an error.

## Architecture patterns

- **Expand-contract migrations:** add nullable → backfill → add constraint/index concurrently → drop old, in separate deploys. Never rename/drop in the same step you deploy code needing it.
- **Concurrent index builds:** `CREATE INDEX CONCURRENTLY` for large tables; avoid long ACCESS EXCLUSIVE locks.
- **Tenant isolation:** schema-per-tenant (strong, heavy) vs column+RLS (flexible); decide by regulatory/noisy-neighbour needs.
- **Read scaling:** replicas for reads (watch replication lag per-request), CQRS only when justified.

## Practical implementation techniques

- Always `select` only needed columns; paginate with cursors on ordered large sets.
- Transactions short and retryable on serialisation failures; avoid holding locks across network calls.
- Soft-delete (`deletedAt`) + unique partial indexes where business rules allow resurrection.
- Migrations reviewed as SQL diffs in PRs (Drizzle Kit/Prisma migrate output), tested against production-sized snapshots.

## Best practices

- Every FK indexed; every filter/sort column considered for composite indexes (leftmost-prefix).
- Constraints in DB (unique/not-null/check) as the last line — app validation is UX, DB constraints are truth.
- `EXPLAIN (ANALYZE, BUFFERS)` every slow query; fix with indexes/rewrites, not bigger instances.

## Common mistakes

- N+1 loops querying per row; `SELECT *` on wide tables.
- String-built raw SQL (injection); Prisma `$queryRaw` unsafe interpolations / Drizzle raw `sql` with user strings.
- Long migrations in deploys causing downtime/locks; no rollback plan.
- RLS enabled without policies (deny-all outage) or policies without RLS (open data).

## Performance considerations

- Connection pools sized per instance × instances ≤ DB capacity; prepared statements on hot paths.
- Vacuum/analyse hygiene, bloat monitoring on heavy-update tables.
- Cache at app/CDN layer for read-heavy projections; materialised views for expensive aggregates.

## Security considerations

- Parameterise everything; least-privilege DB roles per service; secrets via env/secret manager only.
- Audit sensitive reads/writes where required; encrypt PII at rest (disk/TDE) + app-level for fields.
- Backups tested by restoration drills, point-in-time recovery enabled.

## Testing guidance

- Integration tests against real Postgres (testcontainers/ephemeral), incl. migration up/down.
- RLS/permission matrix tests (each role × operation).
- Query-plan regression checks for critical paths in CI (explain snapshots).

## Relevant GitHub references

- Prisma: https://github.com/prisma/orm — [analysis](../../repositories/backend/prisma.md)
- Drizzle: https://github.com/drizzle-team/drizzle-orm — [analysis](../../repositories/backend/drizzle-orm.md)
- Supabase (RLS): https://github.com/supabase/supabase — [analysis](../../repositories/backend/supabase.md)
- Hasura: https://github.com/hasura/graphql-engine — [analysis](../../repositories/backend/hasura.md)

## Further learning resources

- [`architecture-patterns/orm-design.md`](../../architecture-patterns/orm-design.md), PostgreSQL docs (indexes, RLS, locking).
