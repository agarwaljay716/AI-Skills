# Repository Analysis: hasura/graphql-engine

| Field | Value |
| --- | --- |
| GitHub URL | https://github.com/hasura/graphql-engine |
| Owner | Hasura |
| Branch inspected | `master` (accessed 2027-01-01) |
| Availability | Active, not archived |
| License | Apache-2.0 (community; `LICENSE-community` also present) |
| Primary languages | Haskell, Go, TypeScript |
| Category | Backend engineering |
| Related skills | [`backend-engineering`](../../skills/backend-engineering/SKILL.md), [`database-engineering`](../../skills/database-engineering/SKILL.md), [`api-development`](../../skills/api-development/SKILL.md) |

## Main purpose

Hasura GraphQL Engine instantly generates a GraphQL API (plus REST-ified endpoints) over Postgres (and other sources) from the database schema automatically: tracked tables/selects/inserts/updates/deletes/subscriptions with role-based permissions, actions, remote schemas, events, and a console.

## Verified observations

### Technology stack and structure

- Licensed Apache-2.0 (community `LICENSE`, plus `LICENSE-community`). Server is Haskell (`server/src-lib/{Hasura,Data,Database,Control}` verified; `graphql-engine.cabal`, GHC pin `.ghcversion`); CLI in Go (`cli/`), console frontend (`console/`, `frontend/`); `architecture/` docs dir; `docker-compose.yaml`; `AGENTS.md`.

### Architecture

- **Schema-driven generation:** the engine introspects Postgres (tables, views, functions, enums, relationships via FKs/comments) into a GraphQL schema automatically — no SDL hand-writing for CRUD; metadata (`metadata-api-types/` TS types) describes tracked sources/roles/actions.
- **Permission model:** roles × tables × operations (select/insert/update/delete) with row-level (boolean expressions from session variables like `x-hasura-user-id`) and column-level filters compiled to SQL — authorisation lives in the engine, not per-resolver code.
- **Actions & remote schemas:** custom business logic via Actions (HTTP endpoints typed in GraphQL) and stitching remote GraphQL schemas; event triggers (`event-triggers.md`) fire webhooks on row mutations.
- **Streaming/subscriptions:** live queries over Postgres change streams; `dc-agents`/`cli-ext` extend to other databases.

### Implementation techniques and performance strategies

- Single-query joins: GraphQL selection sets compile to one SQL statement with joins — eliminating resolver N+1 by construction.
- Permission predicates are pushed into SQL `WHERE` clauses (index-friendly) rather than post-filtered in app code.
- Haskell runtime + connection pooling keep latency low; console/CLI share the same metadata API.

### Security considerations

- Session variables (`x-hasura-*`) are the auth boundary: they must be set by your auth layer (JWT claims or auth webhook) and client-supplied copies stripped; row filters are only as safe as their boolean expressions — audit every role/table permission, and never expose admin secrets to the console in production. See `SECURITY.md`.

### Testing methodology

Haskell test suites (`server/src-test`, `tests-py` python integration tests verified), `test-postgres`/`test-mssql` suites, benchmarks (`server/benchmarks`), and CLI Go tests (`cli/`). Extensive `architecture/` documentation explains design decisions.

## Design patterns discovered

- **Introspection-as-API:** the database schema is the GraphQL schema.
- **Compiled permissions:** declarative row/column policies become SQL predicates.
- **Actions for escape hatches:** typed custom logic beside auto-CRUD.

## Limitations and trade-offs

- Postgres-first depth: other sources are shallower; exotic SQL (window functions, reporting) fits poorly and pushes you to Actions/views.
- Permission-model complexity is real: mis-tracked tables or permissive roles leak data by default.
- Major-version (v2→v3/DDN) migration is a re-platforming, not an upgrade.

## Lessons learned

1. Compile authorisation into the query (row filters as SQL) so no code path can forget it.
2. Introspect-generate beats hand-maintained API schemas for CRUD-shaped domains.
3. Keep custom logic in typed Actions with the same permissions envelope, not side channels.

## Practical applications

CRUD-heavy BaaS over existing Postgres, internal tools/data APIs, rapid GraphQL backends with row-level security.

## Recommendations (our guidance, not upstream claims)

- Track only needed tables, default-deny roles, derive session vars server-side, and load-test subscriptions before launch.

## Important source links

- [README](https://github.com/hasura/graphql-engine/blob/master/README.md)
- [SECURITY.md](https://github.com/hasura/graphql-engine/blob/master/SECURITY.md)
- [AGENTS.md](https://github.com/hasura/graphql-engine/blob/master/AGENTS.md)
- [architecture](https://github.com/hasura/graphql-engine/tree/master/architecture)
- [server/src-lib/Hasura](https://github.com/hasura/graphql-engine/tree/master/server/src-lib/Hasura)
- [event-triggers.md](https://github.com/hasura/graphql-engine/blob/master/event-triggers.md)
