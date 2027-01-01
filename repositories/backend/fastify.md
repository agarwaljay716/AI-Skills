# Repository Analysis: fastify/fastify

| Field | Value |
| --- | --- |
| GitHub URL | https://github.com/fastify/fastify |
| Owner | Fastify (OpenJS Foundation ecosystem) |
| Branch inspected | `main` (accessed 2027-01-01) |
| Availability | Active, not archived |
| License | MIT |
| Primary languages | JavaScript, TypeScript (types/examples) |
| Category | Backend engineering |
| Related skills | [`backend-engineering`](../../skills/backend-engineering/SKILL.md), [`api-development`](../../skills/api-development/SKILL.md), [`performance-optimization`](../../skills/performance-optimization/SKILL.md) |

## Main purpose

Fastify is a low-overhead Node.js HTTP framework: JSON-schema-driven routing/validation/serialisation, a plugin ecosystem, hooks lifecycle, and pluggable parsers — known for benchmark-class throughput with developer ergonomics.

## Verified observations

### Technology stack and structure

- Node package (repo root): `lib/` contains `route.js`, `handle-request.js`, `hooks.js`, `reply.js`, `request.js`, `context.js`, `decorate.js`, `plugin-utils.js`, `plugin-override.js`, `content-type-parser.js`, `error-handler.js`, `error-serializer.js`, `four-oh-four.js`, `config-validator.js`, `logger-factory.js`/`logger-pino.js`, `initial-config-validation.js` (verified listing). `examples/` (`simple.js`, `hooks.js`, `plugin.js`, `typescript-server.ts`, `http2/https`, `shared-schema`, `benchmark/`). Tests run via borp (`.borp.yaml`).

### Architecture

- **Schema-first routes:** route options accept `schema: {body,querystring,params,headers,response}` — AJV validates input and fast-json-stringify generates fast serializers for output; `shared-schema` examples register reusable `$ref` schemas.
- **Encapsulated plugin contexts:** `register(plugin, opts)` creates a child context inheriting decorations/hooks from parents (`plugin-override.js`); `fastify-plugin` breaks encapsulation for shared plugins. Prefix routing via `route-prefix` options.
- **Hooks lifecycle:** `onRequest → preParsing → preValidation → preHandler → handler → preSerialization → onSend → onResponse` (+ error hooks), as `examples/hooks.js` demonstrates; decorations (`decorate`) add request/reply props.
- **Content-type pipeline:** pluggable parsers (`content-type-parser.js`) with size limits; customisable 404 handler (`four-oh-four.js`); Pino logging integrated (`logger-factory.js`).

### Implementation techniques and performance strategies

- JSON-schema response serialisation (fast-json-stringify codegen) removes per-request `JSON.stringify` guesswork — a major measured throughput factor.
- Router is find-my-way (radix tree) with static > parametric > wildcard precedence.
- Schema compilation/caching at boot (`initial-config-validation`, AJV options) moves cost to startup, not requests.

### Security considerations

- Validation *is* the security boundary here: schemas must reject unknown props (`additionalProperties`) where sensitive; body-size limits in parsers prevent DoS; `trustProxy` must match deployment or `request.ip` spoofing follows. See `SECURITY.md` upstream.

### Testing methodology

borp test runner (`.borp.yaml`), node:test-style suites in `test/`, schema/benchmark examples (`examples/benchmark/`), and `*.test` coverage of hooks/plugins/parsers — the repo's `lib/` filenames mirror the test topics one-to-one (verified).

## Design patterns discovered

- **Schema-compiled validation+serialisation:** declare contracts, get both directions fast.
- **Encapsulated contexts:** register()=child scope; inheritance without globals.
- **Hook pipeline as middleware:** ordered, typed lifecycle stages.

## Limitations and trade-offs

- Schema discipline is up-front cost; schemaless routes lose the speed/safety story.
- Encapsulation surprises newcomers ('my decorator is undefined') until `fastify-plugin` is understood.
- Plugin ecosystem quality varies; each plugin widens the audit surface.

## Lessons learned

1. Compile validators/serializers from declared schemas at boot; never hand-roll per-request `JSON.parse`+checks.
2. Scope plugins by encapsulation so features can't pollute global request shape.
3. Make the 404 and error-serializer first-class, customisable code paths.

## Practical applications

High-throughput Node APIs (incl. TypeScript servers via `examples/typescript-server.ts`), plugin-composed backends, HTTP/2 services.

## Recommendations (our guidance, not upstream claims)

- Schema every route (incl. response), cap body sizes, and load-test with `examples/benchmark` patterns on your own payloads.

## Important source links

- [README](https://github.com/fastify/fastify/blob/main/README.md)
- [SECURITY.md](https://github.com/fastify/fastify/blob/main/SECURITY.md)
- [lib/route.js](https://github.com/fastify/fastify/blob/main/lib/route.js)
- [lib/hooks.js](https://github.com/fastify/fastify/blob/main/lib/hooks.js)
- [lib/handle-request.js](https://github.com/fastify/fastify/blob/main/lib/handle-request.js)
- [examples/hooks.js](https://github.com/fastify/fastify/blob/main/examples/hooks.js)
- [examples/shared-schema.js](https://github.com/fastify/fastify/blob/main/examples/shared-schema.js)
