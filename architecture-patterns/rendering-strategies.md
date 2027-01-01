# Rendering Strategies — Synthesized Guide

Distilled from verified analyses of Next.js, React Router, Vite, Astro, React, Vue, and Svelte. This guide compares strategies so agents pick deliberately per route instead of by habit.

## The strategies

| Strategy | Where HTML is made | JS shipped | Best for | Watch out |
| --- | --- | --- | --- | --- |
| CSR SPA (Vite + React/Vue/Svelte) | Browser | Whole app | Internal tools, authenticated apps, no SEO | Slow first paint, SEO absent |
| SSG | Build time | Shell + islands | Content, docs, marketing | Stale until rebuild/revalidate |
| SSR per-request | Server per hit | Shell + hydrated tree | Personalised pages, SEO + freshness | Server cost per hit; caching care |
| Streaming SSR / RSC | Server, streamed | Server components 0 JS; client leaves hydrate | App shells with slow data below fold | Boundary discipline; serialisable props only |
| Islands (Astro) | Build/request static HTML | Only interactive islands | Content sites with sprinkles of interactivity | App-like interactivity fights the model |
| ISR / on-demand | Static + timed/on-demand revalidation | Like SSG/SSR hybrid | Catalogues, blogs with frequent updates | Cache invalidation correctness |

## Evidence from the reference repos

- **Next.js** (canary): App Router RSC + Cache Components, `app-render.tsx` streaming, CSRF-protected Server Actions; haste/cache semantics change across versions — always read installed docs.
- **React Router**: one core, five modes (Declarative/Data/Framework/RSC×2). Framework mode adds loaders/actions + Vite typegen; Declarative is plain CSR routing. Lesson: progressive adoption on one primitive set.
- **Vite**: not a renderer — dev/build tooling (Rolldown, OXC, Environment API). Pairs with any strategy above; its Environment API thinking (separate client/SSR envs) is the right mental model.
- **Astro**: islands + content collections + Vite environments; `client:*` directives per island; static by default with SSR opt-in per route.
- **React/Vue/Svelte cores**: reactivity engines under all of the above; Svelte compiles components away (no runtime), Vue proxies fine-grained reactivity, React diffs virtual DOM with lane-based scheduling.

## Decision rules

1. **Content-first + SEO → SSG/islands.** Ship HTML + near-zero JS; hydrate only widgets (Astro, Next static).
2. **App shell + personalised data → SSR shell + client islands / RSC.** Stream slow regions with Suspense; keep client components as leaves.
3. **No SEO, authenticated tool → CSR SPA is legitimate.** Spend effort on data layers (React Query/tRPC) instead of SSR plumbing.
4. **Per-route freshness beats per-app dogma:** static marketing, SSR dashboard, CSR admin can coexist (frameworks support per-route modes: Astro `prerender`, Next route config, React Router modes).
5. **Islands vs RSC:** islands optimise pages that are *mostly content*; RSC optimises apps that are *mostly interactive with server data*. Pick by ratio.

## Trade-offs table

| Dimension | CSR | SSG | SSR | Islands | RSC/streaming |
| --- | --- | --- | --- | --- | --- |
| First paint | Slow | Fastest | Medium (streamed: fast shell) | Fastest | Fast shell |
| TTFB cost | - | - | Per-request | - | Per-request (partial) |
| Freshness | Always | On rebuild | Always | Configurable | Always |
| Hosting | Static CDN | Static CDN | Node/edge | Static/edge | Node/edge |
| Complexity | Low | Low | Medium | Low-Med | Med-High |

## Common mistakes

- Defaulting to SSR everywhere because the framework tutorial did (server bill + cache bugs).
- `"use client"` at the root to silence an import (bundle explosion).
- Fetching in effects what loaders/RSC should fetch (waterfalls, leaks).
- Assuming cache behaviours from an old framework version.

## Related

- [`component-architectures.md`](component-architectures.md) · [`backend-architectures.md`](backend-architectures.md) · [frontend-engineering skill](../skills/frontend-engineering/SKILL.md)
