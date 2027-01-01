# Backend Architectures — Synthesized Guide

Distilled from verified analyses of Fastify, NestJS, tRPC, Supabase, Hasura, Strapi, Prisma, and Drizzle.

## Architecture shapes

| Shape | Exemplars | Core idea | Use when |
| --- | --- | --- | --- |
| Minimal plugin framework | Fastify | Encapsulated contexts + schema-compiled validation/serialisation | Throughput + control; small/medium APIs |
| Opinionated DI framework | NestJS | Modules/providers, guard→interceptor→pipe→filter pipeline, multi-transport | Larger teams, enterprise conventions |
| Typed RPC | tRPC | Router type is the client API; Zod at procedure boundary | TS monorepo internal APIs |
| Database-driven BaaS | Supabase | Postgres + RLS + PostgREST auto-REST + Auth/Realtime/Storage | CRUD apps wanting authz in data layer |
| Auto-GraphQL engine | Hasura | Introspected schema → GraphQL + compiled permissions | Instant GraphQL over Postgres |
| Headless CMS | Strapi | Content schemas → admin + auto REST/GraphQL APIs | Editorial/content products |
| ORM layer | Prisma / Drizzle | Schema contract → typed queries + migrations (inside any shape above) | Always — pick per `orm-design.md` |

## Verified architectural evidence

- **Fastify:** `lib/` pipeline (route/hooks/handle-request/reply) + AJV schemas compiling validators and fast-json-stringify serializers at boot; encapsulated plugin inheritance; pino logging; customisable 404/error serializer.
- **NestJS:** injector + metadata-scanned routing; pipeline stages as separate concerns; platform adapters (Express/Fastify) interchangeable; transports (HTTP/microservices/WebSockets) share providers.
- **tRPC:** `initTRPC` router/procedure model; transport adapters (fetch/express/fastify/next/lambda); wire envelope in `rpc.ts`; zero codegen inference; OpenAPI escape hatch.
- **Supabase:** RLS-centric platform; pg-meta metadata API; generated types from OpenAPI; Docker self-host stack; MCP/agent configs in-repo.
- **Hasura:** Haskell engine compiling GraphQL selections + row/column permissions to single SQL statements; Actions for custom logic; event triggers.
- **Strapi:** content-type-builder → DB tables + generated endpoints; React admin bundle; permissions engine gates generated routes; provider substitution (DB/upload/email).

## Decision rules

1. **Internal TS API, shared types → tRPC** (with OpenAPI only if external consumers appear).
2. **Public REST, performance matters → Fastify** (schema every route incl. responses).
3. **Big team / many services needing conventions → NestJS** (global ValidationPipe whitelist, guards by default).
4. **CRUD + auth + realtime wanted now → Supabase** (RLS from day one; `service_role` server-only) **or Hasura** if GraphQL-first.
5. **Content/editorial product → Strapi** (lock public permissions; verify licence tier).
6. **Everywhere:** ORM choice per [`orm-design.md`](orm-design.md); authZ per-object mandatory (IDOR); jobs/outbox for async side-effects; structured logs + request ids; graceful shutdown.

## Cross-cutting pipeline (all shapes converge)

```
parse (size/type limits) → validate (schema, reject unknowns)
→ authenticate → authorise (object-level) → handler (domain service)
→ serialise (compiled) → audit/log (request id, actor, outcome)
```
Implement cross-cutting concerns once as middleware/hooks/guards — never per-route copy-paste.

## Common mistakes

- Business logic in handlers; authN without object authZ; mass assignment.
- N+1 queries; unbounded lists; sync heavy work (email/reports) in-request.
- Generated APIs (PostgREST/Hasura/Strapi) exposed with default-permissive permissions.
- Distributed-monolith extraction before modular-monolith boundaries are proven.

## Related

- [`orm-design.md`](orm-design.md) · [backend-engineering skill](../skills/backend-engineering/SKILL.md) · [api-development skill](../skills/api-development/SKILL.md) · [security README](../security/README.md)
