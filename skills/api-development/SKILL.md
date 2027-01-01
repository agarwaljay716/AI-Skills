# Skill: api-development

## Skill description

Design APIs developers can rely on: REST vs tRPC/RPC vs GraphQL trade-offs, schema-first contracts (Zod/JSON Schema/OpenAPI), auth, errors, pagination, versioning, and generated clients/types without drift.

## When to activate

- Designing endpoints/procedures/schemas or choosing API style.
- Public/third-party APIs, webhooks, or SDK generation.
- Breaking-change, error-format, or pagination problems.

## Core concepts

- **Contract first:** schemas (Zod/JSON Schema) define validation, serialisation, docs, and client types from one source (Fastify response schemas, tRPC procedures, Prisma/Drizzle models feeding APIs).
- **Styles:** REST (resource URLs, cacheable, universal clients) · RPC/typed (tRPC procedure calls, TS-only, zero codegen) · GraphQL (client-selected fields, gateway complexity, Hasura auto-GraphQL). Choose by consumer landscape, not hype.
- **Errors are API:** stable error codes + human messages + request ids; never leak stack traces/internal ids.

## Technical explanations

### tRPC procedure (typed RPC)

```ts
export const appRouter = router({
  getPost: publicProcedure
    .input(z.object({ id: z.string().uuid() }))
    .query(async ({ ctx, input }) => getPostOrThrow(input.id)),
  createPost: protectedProcedure
    .input(z.object({ title: z.string().min(1).max(200) }))
    .mutation(async ({ ctx, input }) => createPost(ctx.user.id, input)),
});
```
Router type *is* the client API; breaking input changes fail compilation everywhere.

### REST (Fastify schema-first) equivalent

Route `schema.body/response` + `additionalProperties: false`, cursor pagination (`?cursor=&limit=`), `201` + `Location` on create, problem+json errors.

### Error shape

```json
{ "error": { "code": "VALIDATION_FAILED", "message": "title is required", "requestId": "req_123", "details": { "field": "title" } } }
```

## Architecture patterns

- **Middleware pipeline:** auth → rate-limit → validate → handler → serialise (Fastify hooks, Nest pipes/guards, tRPC middleware) — cross-cutting once, applied everywhere.
- **Generated surfaces:** OpenAPI from schemas/routers for non-TS consumers (tRPC `openapi` package), GraphQL introspection (Hasura), REST auto-generated (PostgREST/Supabase, Strapi).
- **BFF/gateway when needed:** aggregate internal services behind versioned façades; keep domain APIs internal.
- **Webhooks:** signed payloads (HMAC), event ids + idempotency, retry with backoff, replay tooling.

## Practical implementation techniques

- Cursor pagination for feeds/lists; offset only for admin-style page navigation with caps.
- Idempotency-Key header on unsafe POSTs (payments, orders).
- `ETag`/conditional GET + cache headers on safe REST GETs.
- Filter/sort allowlists (never pass raw query objects to ORM).

## Best practices

- Consistent naming (plural resources, `camelCase` bodies or documented convention), consistent status codes (201 create, 204 delete, 409 conflict, 422 validation).
- Deprecation: version or sunset headers, dual-run windows, changelog + migration guide.
- Rate limits per client/IP with `Retry-After`; quotas documented.

## Common mistakes

- RPC-over-GET mutations; verbs in URLs (`/getUsers`); 200-with-error bodies.
- Unbounded list endpoints; offset pagination on infinite scrolls (skips/dupes).
- Chatty clients (N calls where one batched/joined call suffices — use `include`/GraphQL selections deliberately).
- AuthN without object-level authZ (IDOR), mass assignment, leaking internal errors.
- Breaking schema changes without versioning (add optional fields first).

## Performance considerations

- Batching (tRPC batch link), HTTP caching, field selection (`select`/GraphQL) to cut over-fetch.
- Compression (gzip/br), keep-alive, HTTP/2 where supported (Fastify examples include http2/https).
- Avoid N+1 at every layer: DB joins/batching, dataloaders for GraphQL resolvers.

## Security considerations

- Authenticate/authenticate-objects; validate with schemas (reject unknown fields where sensitive).
- CORS allowlists (no wildcard with credentials), CSRF tokens/SameSite for cookie auth, signed webhooks, scoped API keys with rotation.
- Rate-limit auth + expensive endpoints; audit-log sensitive mutations.

## Testing guidance

- Contract tests (schema snapshots/OpenAPI diff in CI — breaking-change detection).
- Integration: client↔server round-trips (tRPC `packages/tests` model), authZ matrix per endpoint.
- Load tests on hot paths; webhook replay/idempotency tests.

## Relevant GitHub references

- tRPC: https://github.com/trpc/trpc — [analysis](../../repositories/backend/trpc.md)
- Fastify: https://github.com/fastify/fastify — [analysis](../../repositories/backend/fastify.md)
- Hasura GraphQL: https://github.com/hasura/graphql-engine — [analysis](../../repositories/backend/hasura.md)
- Supabase PostgREST: https://github.com/supabase/supabase — [analysis](../../repositories/backend/supabase.md)
- NestJS: https://github.com/nestjs/nest — [analysis](../../repositories/backend/nest.md)

## Further learning resources

- [`architecture-patterns/backend-architectures.md`](../../architecture-patterns/backend-architectures.md), RFC 9457 (Problem Details), OpenAPI spec.
