# Repository Analysis: trpc/trpc

| Field | Value |
| --- | --- |
| GitHub URL | https://github.com/trpc/trpc |
| Owner | tRPC |
| Branch inspected | `main` (accessed 2027-01-01) |
| Availability | Active, not archived |
| License | MIT |
| Primary languages | TypeScript |
| Category | Backend engineering |
| Related skills | [`api-development`](../../skills/api-development/SKILL.md), [`backend-engineering`](../../skills/backend-engineering/SKILL.md), [`testing-debugging`](../../skills/testing-debugging/SKILL.md) |

## Main purpose

tRPC is end-to-end type-safe APIs for TypeScript: define procedures once on the server (with Zod/input schemas), call them from the client with full inference and no code generation — over HTTP adapters (fetch/express/fastify/next).

## Verified observations

### Technology stack and structure

- pnpm monorepo: `packages/{server,client,react-query,tanstack-react-query,next,openapi,tests,upgrade}` (verified); oxlint/oxfmt configs; `examples/` covering express, fastify, lambda, bun, cloudflare-workers, deno-deploy, minimal, lazy-load (verified listing).
- `packages/server/src/` contains `adapters/`, `http.ts`, `rpc.ts`, `shared.ts`, `observable/`, `vendor/`, `unstable-core-do-not-import/` (the versioned core API) and `__tests__/`.

### Architecture

- **Router/procedure model:** `initTRPC.context<>().create()` yields `t.router({ getPost: t.procedure.input(schema).query(...) })`; procedures compose `middleware` (`t.middleware`) for auth/logging and `.use()` chains.
- **Transport adapters:** `adapters/fetch`, express, fastify, next, lambda translate HTTP ↔ RPC envelope (`rpc.ts` defines the wire format); `http.ts` implements content-type negotiation and error formatting (`TRPCError`).
- **Client inference:** `createTRPCClient` / React Query bindings (`react-query`, `tanstack-react-query` packages) infer procedure paths/input/output types from the `AppRouter` type — zero codegen, breaking changes surface at compile time.
- **OpenAPI package:** `packages/openapi` derives REST/OpenAPI surfaces from routers for non-TS consumers.

### Implementation techniques and performance strategies

- No codegen step and no runtime schema parsing beyond input validators (Zod) keeps the hot path lean; batching (`httpBatchLink`) collapses N procedure calls into one request.
- Subscriptions stream over WebSockets/SSE via observable primitives (`observable/`), sharing the procedure pipeline.
- Transformers (e.g. SuperJSON) preserve Dates/Maps across JSON without custom (de)serialise code per endpoint.

### Security considerations

- Input validation via Zod-on-procedure is mandatory (never trust client casts); `context` carries auth principal — every procedure must check it (middleware pattern). CORS/CSRF handled at adapter level; error codes must not leak internals.

### Testing methodology

Vitest unit tests across `packages/server/src/__tests__`, `packages/tests` integration suite (client+server round-trips), and examples run as smoke tests (`examples/.test`).

## Design patterns discovered

- **Types as the API contract:** the router type *is* the client API.
- **Middleware composition:** auth/logging/ratelimit as procedure wrappers.
- **Adapter pattern:** one core, many HTTP frameworks/runtimes.

## Limitations and trade-offs

- TypeScript-only end-to-end: non-TS clients need the OpenAPI package or a REST façade.
- Inference depth can slow TS servers on very large routers without lazy loading (`examples/lazy-load`).
- Versioning is by redeploy: mobile/native clients pinning old router types need compat care.

## Lessons learned

1. When client and server share a language, make the API a typed function call and delete the codegen/REST-client layer.
2. Validate at the procedure boundary with schemas; infer everything else.
3. Keep an escape hatch (OpenAPI/REST adapter) for non-typed consumers from day one.

## Practical applications

TypeScript monorepos/full-stack apps (Next.js, Remix, standalone servers) wanting internal APIs without REST boilerplate.

## Recommendations (our guidance, not upstream claims)

- Validate every input with Zod, authenticate in middleware, batch client calls, and expose OpenAPI only where external consumers exist.

## Important source links

- [README](https://github.com/trpc/trpc/blob/main/README.md)
- [packages/server/src/index.ts](https://github.com/trpc/trpc/blob/main/packages/server/src/index.ts)
- [packages/server/src/adapters](https://github.com/trpc/trpc/tree/main/packages/server/src/adapters)
- [packages/react-query](https://github.com/trpc/trpc/tree/main/packages/react-query)
- [packages/openapi](https://github.com/trpc/trpc/tree/main/packages/openapi)
- [examples/minimal](https://github.com/trpc/trpc/tree/main/examples/minimal)
