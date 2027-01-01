# Skill: frontend-engineering

## Skill description

Build fast, accessible, maintainable browser applications: choose rendering strategies deliberately, structure components, manage state at the right scope, and ship lean bundles through a modern toolchain (Vite, framework dev servers, tree-shaking bundlers).

## When to activate

- Starting or restructuring any web frontend (SPA, SSR, islands, static).
- Choosing between React/Vue/Svelte/Astro or between CSR/SSR/SSG/streaming.
- Bundle-size, hydration, or Core Web Vitals problems.
- Setting up Vite/build tooling, env handling, or asset pipelines.

## Core concepts

- **Rendering strategies:** CSR (client-rendered), SSR (per-request HTML), SSG (build-time HTML), ISR/streaming hybrids, islands (Astro), RSC (server components with client islands). No strategy is universally best — decide per route by interactivity, freshness, and SEO needs.
- **Reactivity models:** React (render + diff + hooks), Vue (proxy-based fine-grained reactivity), Svelte (compile-time signals/runes) — see synthesized comparison in [`architecture-patterns/component-architectures.md`](../../architecture-patterns/component-architectures.md).
- **Build pipeline:** dev server with HMR (Vite/Rolldown), production bundling/minification, code-splitting by route/component, tree-shaking, env injection (`import.meta.env`, never secrets in client env).
- **Component contracts:** props down, events/callbacks up; colocate state; lift only when siblings truly share it.

## Technical explanations

### Rendering decision

| Need | Strategy |
| --- | --- |
| SEO + fast first paint, mostly static | SSG (Astro/Next static) |
| Personalised/authenticated app shell | SSR shell + client islands |
| Internal tool, no SEO | CSR SPA (Vite) is fine and simplest |
| Mostly content, sprinkle of interactivity | Islands (Astro) |
| Streaming data under a shell | RSC + Suspense/shell streaming |

### State scope ladder

1. Local component state (`useState`/signals) — default.
2. URL/search-param state — shareable, back-button friendly.
3. Server state cache (React Query/tRPC) — fetched data, not `useEffect`+`useState` copies.
4. Global client store (Zustand/context) — truly cross-app UI state only.

## Architecture patterns

- **Route-first code-splitting:** lazy-load per route so initial bundle ≈ shell + first screen.
- **Server/client boundary:** data fetching and secrets server-side; interactive leaf components client-side (Next.js RSC, React Router `.server` modules).
- **Environment API thinking (Vite):** separate client/SSR environments instead of one tangled config.

## Practical implementation techniques

```tsx
// Route-level splitting + server data, client island for interaction.
// ServerComponent fetches; ClientIsland is the only hydrated part.
export default async function ProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const product = await getProduct(id); // server-only fetch
  return (
    <main>
      <h1>{product.name}</h1>
      <AddToCartButton productId={product.id} /> {/* client island */}
    </main>
  );
}
```

## Best practices

- Measure before optimising: bundle analyser + Web Vitals (LCP/INP/CLS) in CI.
- Prefer native semantics (`<button>`, `<a>`, `<dialog>`) — accessibility for free.
- Keep the client bundle honest: dynamic-import heavy libraries (charts, editors, 3D).
- Type props at component boundaries; inferable ≠ explicit.

## Common mistakes

- Fetching in `useEffect` what the server/loader should fetch (waterfalls, spinners, leaks).
- Global store for server data (stale caches, double sources of truth).
- Shipping secrets via `VITE_*`/`NEXT_PUBLIC_*` env vars — everything prefixed public is public.
- One giant bundle; no route splitting; images unoptimised (CLS + LCP damage).

## Performance considerations

- Budget: initial JS ideally < ~170KB gzip for content pages; apps justify more, rarely 1MB+.
- Images: responsive `srcset`, modern formats, explicit dimensions (CLS).
- Fonts: `font-display: swap`, self-host/subset, preload critical weights only.

## Security considerations

- Escape by default (framework JSX/text); sanitise any raw HTML (DOMPurify) before `dangerouslySetInnerHTML`.
- CSP headers, `rel="noopener"` on `target=_blank`, validate all user input server-side.
- Never embed API keys/tokens in client bundles.

## Testing guidance

- Unit: pure logic + component render (Testing Library: query by role/label).
- E2E (Playwright): critical journeys only, against production build.
- A11y: axe in CI; keyboard-only pass per interactive component.

## Relevant GitHub references

- React: https://github.com/facebook/react — [analysis](../../repositories/frontend/react.md)
- Vite: https://github.com/vitejs/vite — [analysis](../../repositories/frontend/vite.md)
- Next.js: https://github.com/vercel/next.js — [analysis](../../repositories/frontend/next.js.md)
- Astro: https://github.com/withastro/astro — [analysis](../../repositories/developer-tools/astro.md)
- Vue core: https://github.com/vuejs/core — [analysis](../../repositories/frontend/vue-core.md)
- Svelte: https://github.com/sveltejs/svelte — [analysis](../../repositories/frontend/svelte.md)

## Further learning resources

- [`architecture-patterns/rendering-strategies.md`](../../architecture-patterns/rendering-strategies.md)
- Web Vitals documentation (web.dev), MDN HTML/CSS/JS references.
