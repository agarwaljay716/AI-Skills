# Skill: nextjs-development

## Skill description

Build production Next.js apps correctly: App Router file conventions, RSC boundaries, caching/revalidation, server actions, route handlers, middleware, metadata/SEO, and deployment-aware configuration — while respecting that current Next.js versions differ from training-data-era APIs.

## When to activate

- Any Next.js App Router feature, routing, data-fetching, or caching task.
- Debugging stale data, hydration errors, or bundle bloat in Next.js.
- Upgrading Next.js versions or migrating Pages→App Router.

## Core concepts

- **App Router conventions:** `app/` routes with `layout.tsx`, `page.tsx`, `loading.tsx`, `error.tsx`, `not-found.tsx`, route groups `(group)`, parallel/intercepting routes.
- **Server Components default:** pages/layouts are RSC unless `"use client"`; client components are leaves. Server-only code (`server-only` imports) must never reach the client bundle.
- **Caching layers:** request memoisation (`fetch` dedupe per render), Data Cache (opt-in fetch persistence/revalidation), Full Route Cache (static), Router Cache (client navigation). Current versions (Cache Components/`'use cache'`) change defaults — check the installed version's docs in `node_modules/next/dist/docs/` before writing code (per upstream `AGENTS.md` guidance).
- **Server Actions:** async server functions invoked from forms/client components; they are public POST endpoints — validate + authorise inside, every time.

## Technical explanations

```tsx
// app/products/[id]/page.tsx — server component data flow
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const product = await db.product.findUnique({ where: { id } }); // server-only
  if (!product) notFound();
  return <AddToCart id={product.id} />; // client leaf gets serialisable props only
}
export async function generateMetadata({ params }) { /* title/openGraph per route */ }
```

Streaming: wrap slow subtrees in `<Suspense>` so the shell streams first.

## Architecture patterns

- **Layout-per-section:** shared UI in layouts; navigation doesn't remount layouts.
- **Route handlers for webhooks/APIs** (`route.ts`), server actions for mutations from UI.
- **Middleware (proxy) sparingly:** auth redirects/geo at edge; heavy work server-side.
- **Image/font optimisation built-ins:** `next/image`, `next/font` (no layout shift, self-hosted).

## Practical implementation techniques

- Parallel data fetches with `Promise.all`; preload patterns to avoid waterfalls.
- `revalidatePath`/`revalidateTag` after mutations; prefer tag-based invalidation.
- `loading.tsx` skeletons matching final layout to avoid CLS.
- Env validation at boot (`@t3-oss/env-nextjs`-style) — fail fast on missing server vars.

## Best practices

- Read the installed Next.js version's bundled docs before using new APIs (breaking changes are frequent).
- Keep client components small and deep in the tree.
- Static-by-default: opt into dynamic rendering only where data is per-request.
- Prefer `<Link>` prefetching; `next/image` with explicit sizes.

## Common mistakes

- Marking whole subtrees `"use client"` to fix an import error (bundle + perf disaster).
- Treating Server Actions as trusted (no authZ/validation) — they are internet-facing.
- Assuming fetch caching behaviours from old versions.
- Secrets in `NEXT_PUBLIC_*` vars; DB clients imported into client components.
- `useSearchParams` without Suspense boundary (CSR bailout/SSG errors).

## Performance considerations

- Bundle analyser (`@next/bundle-analyzer`) on every major release.
- Static generation + CDN for marketing/content routes; dynamic only where required.
- Optimise fonts/images/Core Web Vitals per route (LCP element first).

## Security considerations

- Next.js ships CSRF protection for Server Actions (Origin vs Host checks) — keep it enabled; still authorise inside actions.
- Headers via `next.config`/`middleware`: CSP, HSTS, `X-Content-Type-Options`, frame denial where appropriate.
- `next.config` redirects/rewrites validate destinations (open-redirect risk).

## Testing guidance

- Unit (Vitest) for server logic/actions; component tests for client leaves.
- E2E Playwright against `next build && next start`; test both cache states (cold/warm).
- Typecheck + lint in CI; check the client bundle for server-only leakage.

## Relevant GitHub references

- Next.js: https://github.com/vercel/next.js — [analysis](../../repositories/frontend/next.js.md)
- React Router (alternative): https://github.com/remix-run/react-router — [analysis](../../repositories/frontend/react-router.md)

## Further learning resources

- Installed-version docs: `node_modules/next/dist/docs/`; [`code-examples/nextjs/`](../../code-examples/README.md).
