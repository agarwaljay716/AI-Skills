# Skill: backend-engineering

## Skill description

Design and build reliable server backends: framework selection (Fastify/Nest/tRPC/Supabase/Hasura/Strapi), module boundaries, request pipelines, auth/authZ, background work, observability, and operational safety (timeouts, retries, graceful shutdown).

## When to activate

- Starting a backend, choosing a framework, or adding a major subsystem.
- Auth, migrations, queues, websockets/realtime, or third-party integrations.
- Production incidents: latency, error storms, leaks, cascading failures.

## Core concepts

- **Framework shapes:** minimal/composable (Fastify: plugins + schemas), opinionated DI/modules (Nest), typed-RPC (tRPC), BaaS/database-driven (Supabase RLS/PostgREST, Hasura), CMS-generated (Strapi). Choose by team size, API consumers, and how much behaviour you want generated vs written.
- **Request pipeline:** parse → validate (schema) → authenticate → authorise → handler → serialise; cross-cutting concerns (logging, tracing, ratelimit) as middleware/hooks, never copy-pasted per route.
- **Stateless handlers, stateful stores:** app servers scale horizontally; Postgres/Redis/queues hold state. Sessions via tokens/cache, not server memory.

## Technical explanations

### Fastify schema-first route

```js
fastify.post('/orders', {
  schema: {
    body: { type: 'object', required: ['sku', 'qty'], additionalProperties: false,
      properties: { sku: { type: 'string' }, qty: { type: 'integer', minimum: 1 } } },
    response: { 201: { type: 'object', properties: { id: { type: 'string' } } } },
  },
  preHandler: [fastify.authenticate],
}, async (req, reply) => {
  const order = await orders.create(req.user.id, req.body);
  return reply.code(201).send(order);
});
```
Schemas compile validators *and* fast serializers at boot (Fastify model).

### Nest pipeline equivalent

Guards (authZ) → interceptors (logging/cache) → pipes (ValidationPipe whitelist) → handler → filters (errors). tRPC equivalent: `procedure.input(zod).use(authMiddleware).mutation(...)`.

## Architecture patterns

- **Modular monolith first:** modules with explicit exports (Nest `@Module`, Fastify encapsulated contexts); split services only on proven scaling/ownership needs.
- **Repository/port layer:** domain logic depends on interfaces; ORM/HTTP adapters sit outside (swap Prisma/Drizzle without touching domain).
- **Outbox/jobs for async:** transactional outbox → queue workers (idempotent handlers, dead-letter + alerts); never fire-and-forget emails/payments in-request.
- **AuthZ in the datastore where possible:** Postgres RLS (Supabase) or compiled row filters (Hasura) so every access path inherits policy.

## Practical implementation techniques

- Config via env with boot-time validation; fail fast, never default secrets.
- Structured logging (Pino/pino-http), correlation/request ids propagated everywhere (incl. jobs).
- Timeouts + retries with jitter + circuit breakers on outbound calls; bulkheads per dependency.
- Graceful shutdown: drain requests, close pools, finish in-flight jobs.

## Best practices

- Idempotency keys on payment/mutation endpoints; safe retries by design.
- Pagination (cursor) + filtering/sorting contracts on every list endpoint; cap page sizes.
- Version APIs deliberately (URL/header/tRPC router versions); deprecate with sunset headers.

## Common mistakes

- Business logic in controllers/handlers (untestable, reused nowhere).
- Trusting client-validated input; mass-assignment without whitelists.
- N+1 queries; unbounded list endpoints; missing indexes on filter columns.
- Secrets in repo/client bundles; `service_role`-style bypass keys in frontend.
- Synchronous heavy work in-request (reports, emails, webhooks) without queues.

## Performance considerations

- Schema-compiled serialisation (Fastify), connection pooling sized to DB, prepared statements (Prisma/Drizzle).
- Cache read-heavy, slow-changing data at CDN/Redis with explicit TTL/invalidation; measure before caching.
- Load-test hot endpoints; watch p95/p99, not averages.

## Security considerations

- Authenticate every route by default; authorise per-object (ownership checks) — IDOR is the top API bug class.
- Parameterised queries only; rate-limit auth/payment endpoints; audit logs for sensitive actions.
- CORS allowlists, security headers, body-size limits, `trustProxy` correct for deployment.

## Testing guidance

- Unit: domain logic pure. Integration: HTTP against real DB (testcontainers) incl. RLS/permission matrices.
- Contract tests for public APIs; load tests for hot paths; chaos checks for dependency failures.

## Relevant GitHub references

- Fastify: https://github.com/fastify/fastify — [analysis](../../repositories/backend/fastify.md)
- NestJS: https://github.com/nestjs/nest — [analysis](../../repositories/backend/nest.md)
- Supabase: https://github.com/supabase/supabase — [analysis](../../repositories/backend/supabase.md)
- Hasura: https://github.com/hasura/graphql-engine — [analysis](../../repositories/backend/hasura.md)
- Strapi: https://github.com/strapi/strapi — [analysis](../../repositories/backend/strapi.md)

## Further learning resources

- [`architecture-patterns/backend-architectures.md`](../../architecture-patterns/backend-architectures.md), [`security/README.md`](../../security/README.md).
