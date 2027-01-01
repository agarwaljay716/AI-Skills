# Repository Analysis: remix-run/react-router

| Field | Value |
| --- | --- |
| GitHub URL | https://github.com/remix-run/react-router |
| Owner | Remix Software / Shopify |
| Branch inspected | `main` (accessed 2027-01-01) |
| Availability | Active, not archived |
| License | MIT (`LICENSE.md`) |
| Primary languages | TypeScript, JavaScript |
| Category | Frontend engineering |
| Related skills | [`frontend-engineering`](../../skills/frontend-engineering/SKILL.md), [`software-architecture`](../../skills/software-architecture/SKILL.md), [`api-development`](../../skills/api-development/SKILL.md) |

## Main purpose

React Router is a multi-strategy routing and data-loading library/framework for React: usable minimally as a client router or maximally as a full-stack framework with loaders, actions, SSR, type generation, and server adapters.

## Verified observations

### Technology stack and structure

- pnpm monorepo (`pnpm@11.7.0`), TypeScript, Jest unit tests, Playwright integration tests, changeset-style release scripts under `scripts/changes/`.
- 10 packages: `react-router` (core), `create-react-router`, `react-router-dev`, `react-router-fs-routes`, `react-router-node`, `react-router-express`, `react-router-cloudflare`, `react-router-serve`, `react-router-architect`, `react-router-remix-routes-option-adapter`.
- Architecture decision records under `decisions/` (e.g. `0001-use-blocker.md`, `0002-lazy-route-modules.md`, `0003-data-strategy.md`, `0004-streaming-apis.md`, `0014-context-middleware.md`, `0015-observability.md`, `0019-application-controlled-route-discovery.md`).
- `AGENTS.md` documents five supported modes: Declarative, Data, Framework, RSC Data (unstable), RSC Framework (unstable).

### Architecture

- **Core package `packages/react-router/lib/`:** `components.tsx`, `hooks.tsx`, `context.ts`, `actions.ts`, `href.ts`, `errors.ts`, `router/` (pure state machine and navigation logic), `dom/` (browser history), `server-runtime/` (server-side request handling), `rsc/` (experimental RSC runtime), and `types/`.
- **Framework tooling `packages/react-router-dev/`:** `vite/plugin.ts` (Framework mode), `vite/rsc/plugin.ts` (RSC Framework), `typegen/`, `config/`, `routes.ts`, `manifest.ts`, and `cli/`.
- **Server adapters:** `react-router-node`, `react-router-express`, `react-router-cloudflare` isolate platform request/response handling from the framework core.
- **File-system routing:** `react-router-fs-routes` provides `flatRoutes()`, converting file trees into nested route configs.
- **Data flow:** route modules export `loader`, `action`, `default`, and error boundaries; the router state machine drives navigation, fetchers, revalidation, and deferred/streaming responses.

### Implementation techniques and performance strategies

- Pure router state machine (`lib/router/`) is independent of React and DOM, enabling unit testing without rendering.
- Lazy route modules (`decisions/0002-lazy-route-modules.md`) split code by route so navigation loads only needed modules.
- Framework mode uses Vite for transforms, SSR builds, and type generation (`pnpm typegen`) to infer loader/action types into components.
- Streaming/deferred APIs (`decisions/0004-streaming-apis.md`) let slow loaders resolve after the initial shell renders.
- Context middleware (`decisions/0014-context-middleware.md`) composes request-scoped behavior across loaders/actions.
- Decision `0009-do-not-rely-on-treeshaking-for-correctness.md` records an important constraint: server-only code must be separated by build boundaries, not assumed to be tree-shaken away.

### Security considerations

- `SECURITY.md` and `decisions/0010-splitting-up-client-and-server-code-in-vite.md` address the client/server boundary: server-only modules must not be imported into client bundles.
- `actions.ts` and `server-runtime/` handle mutations; frameworks built on React Router must still implement authentication, authorization, and CSRF defenses appropriate to their deployment.
- `decisions/0018-custom-fetch.md` documents custom fetch handling for outbound requests.

### Testing methodology

- Jest (`packages/react-router/__tests__/`) for router state, pure server runtime, and components.
- Playwright integration tests (`integration/`, e.g. `integration/middleware-test.ts`) for framework behavior across adapters.
- Type generation checks and `pnpm run typecheck`, `pnpm run lint`, `pnpm run docs` (JSDoc-derived API docs).

## Design patterns discovered

- **Progressive adoption ladder:** Declarative → Data → Framework modes with the same primitives.
- **State-machine core + React adapter:** pure transition logic with a thin `RouterProvider` layer.
- **Route module contract:** colocated `loader`/`action`/component/errorElement co-locates read, write, and UI for a route.
- **Platform adapters:** Node, Express, Cloudflare, and serve runtimes share a framework core.
- **Explicit architecture decision records:** design rationale is preserved in `decisions/`.

## Limitations and trade-offs

- Five modes plus unstable RSC modes create choice overload; `AGENTS.md` explicitly requires identifying the target mode before changing code.
- Framework mode ties build tooling to Vite and route conventions; Data/Declarative modes remain more portable.
- Server/client code separation requires discipline (Vite `.server` conventions), not just tree-shaking.
- RSC modes are marked unstable in the repository's own guide.

## Lessons learned

1. A pure, framework-agnostic router state machine is vastly easier to test and reuse than one entangled with React effects.
2. Type generation from route modules eliminates an entire class of loader/component mismatch bugs.
3. Preserve architecture decisions as versioned documents so future contributors understand *why* constraints exist.
4. Never rely on tree-shaking to keep secrets out of client bundles; enforce build-time module boundaries.

## Practical applications

- SPAs needing data loaders without a full framework.
- Full-stack SSR applications deployable to Node, Express, or Cloudflare Workers.
- Incremental migration from Declarative routing to Framework mode.

## Recommendations (our guidance, not upstream claims)

- Choose the simplest mode that satisfies the requirement; do not adopt Framework mode solely for routing.
- Keep server-only imports behind explicit `.server` modules and verify the client bundle for leaked secrets.
- Use `defer`/streaming for slow non-critical loaders while keeping above-the-fold data awaited.

## Important source links

- [AGENTS.md](https://github.com/remix-run/react-router/blob/main/AGENTS.md)
- [README](https://github.com/remix-run/react-router/blob/main/README.md)
- [lib/router/](https://github.com/remix-run/react-router/tree/main/packages/react-router/lib/router)
- [lib/components.tsx](https://github.com/remix-run/react-router/blob/main/packages/react-router/lib/components.tsx)
- [lib/server-runtime/](https://github.com/remix-run/react-router/tree/main/packages/react-router/lib/server-runtime)
- [react-router-dev/vite/plugin.ts](https://github.com/remix-run/react-router/blob/main/packages/react-router-dev/vite/plugin.ts)
- [decisions/0002-lazy-route-modules.md](https://github.com/remix-run/react-router/blob/main/decisions/0002-lazy-route-modules.md)
- [decisions/0010-splitting-up-client-and-server-code-in-vite.md](https://github.com/remix-run/react-router/blob/main/decisions/0010-splitting-up-client-and-server-code-in-vite.md)
