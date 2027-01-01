# Code Examples

Original, commented, illustrative examples written for AI-Skills. They demonstrate documented concepts from the reference repositories without copying upstream source. Each file states its prerequisites (framework/package) — run them inside a project that has those dependencies; type-check with the project's tsconfig.

| Example | Skill | Concepts |
| --- | --- | --- |
| [`react/transition-search.tsx`](react/transition-search.tsx) | react-development | Transitions, deferred values, urgent vs non-urgent updates |
| [`nextjs/product-page.tsx`](nextjs/product-page.tsx) | nextjs-development | RSC data flow, streaming Suspense, metadata, client leaves |
| [`design-system/tailwind-theme.css`](design-system/tailwind-theme.css) | design-systems | Semantic tokens, `data-theme` dark mode |
| [`animation/motion-variants.tsx`](animation/motion-variants.tsx) | animation-engineering | Variants/stagger, springs, MotionValues sans re-render, reduced motion |
| [`threejs/minimal-scene.js`](threejs/minimal-scene.js) | threejs-webgl | Scene setup, DPR cap, resize, disposal lifecycle |
| [`api/fastify-route.js`](api/fastify-route.js) | api-development | Schema-first routes, compiled serializers, cursor pagination |
| [`api/trpc-router.ts`](api/trpc-router.ts) | api-development | Typed RPC, Zod boundary validation, auth middleware |
| [`database/drizzle-schema.ts`](database/drizzle-schema.ts) | database-engineering | Schema-as-TS, relations, indexes, batched joins |
| [`security/secure-server-action.ts`](security/secure-server-action.ts) | cybersecurity | AuthN→validate→object-authZ→audit pipeline |

## Conventions

- Examples are starting points, not production code: stubbed services are marked (`declare`, TODO comments).
- Verify APIs against the installed library versions before adapting (frameworks evolve quickly — esp. Next.js).
- No secrets, no real endpoints, no copied upstream code.
