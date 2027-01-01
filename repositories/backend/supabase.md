# Repository Analysis: supabase/supabase

| Field | Value |
| --- | --- |
| GitHub URL | https://github.com/supabase/supabase |
| Owner | Supabase |
| Branch inspected | `master` (accessed 2027-01-01) |
| Availability | Active, not archived |
| License | Apache-2.0 |
| Primary languages | TypeScript, SQL, Docker |
| Category | Backend engineering |
| Related skills | [`backend-engineering`](../../skills/backend-engineering/SKILL.md), [`database-engineering`](../../skills/database-engineering/SKILL.md), [`api-development`](../../skills/api-development/SKILL.md) |

## Main purpose

Supabase is an open-source Postgres backend platform (Firebase alternative): Postgres + PostgREST (auto REST), Auth, Storage, Realtime, Edge Functions, pg-meta/vector, Studio dashboard, and client libraries — shipped as self-hostable Docker services plus a hosted platform.

## Verified observations

### Technology stack and structure

- Licensed Apache-2.0. Monorepo (pnpm/Turbo, `turbo.jsonc`): `apps/{studio,www,docs,design-system,ui-library,learn,kb}`, `packages/{common,p exhaustive...}` — verified: `api-types`, `config`, `pg-meta`, `icons`, `shared-data`, `docs-search`, `generator`, `dev-tools`. `docker/` self-hosting stack, `supabase/` CLI schemas, `examples/` (auth, realtime, database, edge-functions, caching, slack-clone). `AGENTS.md`/`CLAUDE.md` + `.mcp.json` (MCP server config) — agent-native repo.
- Core services are separate upstream components orchestrated here (PostgREST, GoTrue/Auth, Realtime, Storage API, pg-meta) — this repo is the platform/docs/studio/examples monorepo, verified by `docker/` compose definitions.

### Architecture

- **Postgres-as-backend:** schema, RLS (row-level security) policies, views/triggers/functions in Postgres drive API authZ; PostgREST exposes tables/views as REST under the caller's JWT role.
- **Studio (`apps/studio`):** Next.js dashboard rendering table/SQL/logs/auth/storage management against pg-meta (`packages/pg-meta` — the metadata API used by Studio and CLI).
- **Generated types:** `packages/api-types` generates TS types from OpenAPI/PostgREST introspection.
- **Edge Functions:** Deno-based runtime docs/examples (`examples/edge-functions`) for custom logic at the edge with shared auth context.

### Implementation techniques and performance strategies

- RLS policies push authorisation into the database query plan — one extra predicate per row access rather than per-endpoint checks.
- PostgREST lets clients request embedded joins in a single query (`select=*,related(...)`), avoiding N+1 API design.
- Realtime uses Postgres logical replication (WAL) → broadcast, avoiding polling.

### Security considerations

- Security model is RLS-centric: every table needs RLS enabled + policies; `anon` key is public by design (safe only with RLS), `service_role` bypasses RLS and must never ship to clients. Storage bucket policies and SQL injection via PostgREST filters (parameterised by PostgREST) complete the model — see `SECURITY.md` upstream and `apps/docs`.

### Testing methodology

Playwright/e2e (`e2e/`), unit + type tests per package, GitHub Actions hardening configs (`zizmor.yml` at root), and comprehensive docs (`apps/docs`) with runnable examples per feature.

## Design patterns discovered

- **Database-programmed backend:** policies/triggers/views as the API contract.
- **Auto-generated REST:** introspect schema, generate endpoints (PostgREST).
- **Metadata API (pg-meta):** one service mediates all schema introspection for Studio/CLI clients.

## Limitations and trade-offs

- RLS policy complexity grows with relational features; badly written policies silently leak rows (default-deny only if RLS enabled).
- Vendor-shaped edges (Realtime limits, Edge Function runtimes) still need exit planning (standard Postgres + SQL exports mitigate).
- Self-hosting the full stack (`docker/`) is operationally heavy vs hosted.

## Lessons learned

1. Encode authorisation in the datastore (RLS) so every access path (REST, SQL, realtime) inherits it — the strongest lesson in this repo.
2. Generate types/clients from server introspection (OpenAPI) to eliminate client/server drift.
3. Ship an MCP/agent config in-repo so assistants work with correct conventions from day one.

## Practical applications

MVPs/startups needing auth+DB+storage+realtime without building a backend; internal tools; self-hosted Firebase-alternative stacks.

## Recommendations (our guidance, not upstream claims)

- Enable RLS on every table from day one; keep `service_role` server-only; write policy tests (multi-user) in CI.

## Important source links

- [README](https://github.com/supabase/supabase/blob/master/README.md)
- [SECURITY.md](https://github.com/supabase/supabase/blob/master/SECURITY.md)
- [docker](https://github.com/supabase/supabase/tree/master/docker)
- [apps/studio](https://github.com/supabase/supabase/tree/master/apps/studio)
- [packages/pg-meta](https://github.com/supabase/supabase/tree/master/packages/pg-meta)
- [packages/api-types](https://github.com/supabase/supabase/tree/master/packages/api-types)
- [examples](https://github.com/supabase/supabase/tree/master/examples)
- [.mcp.json](https://github.com/supabase/supabase/blob/master/.mcp.json)
