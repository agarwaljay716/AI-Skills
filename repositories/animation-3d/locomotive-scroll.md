# Repository Analysis: locomotivemtl/locomotive-scroll

| Field | Value |
| --- | --- |
| GitHub URL | https://github.com/locomotivemtl/locomotive-scroll |
| Owner | Locomotive Montréal |
| Branch inspected | `main` (accessed 2027-01-01) |
| Availability | Active, not archived |
| License | MIT |
| Primary languages | TypeScript |
| Category | Animation and 3D engineering |
| Related skills | [`animation-engineering`](../../skills/animation-engineering/SKILL.md), [`frontend-engineering`](../../skills/frontend-engineering/SKILL.md), [`performance-optimization`](../../skills/performance-optimization/SKILL.md) |

## Main purpose

Locomotive Scroll is a smooth-scrolling library (virtual-scroll + transform-based inertia) with intersection-aware elements (`data-scroll` reveals/parallax) — the classic 'butter-smooth scroll' effect implemented by translating a scroller container.

## Verified observations

### Technology stack and structure

- Turborepo (`turbo.json`): `packages/{lib,demo,docs,landing}`; lib sources `packages/lib/{core,utils,styles}`, entry `packages/lib/index.ts`, types `packages/lib/types.ts`, build `tsdown.config.ts`; Biome config at root; Vitest (`packages/lib/vitest.config.ts`, `tests/`).

### Architecture

- **Virtual smooth core:** `packages/lib/core/Core.ts` maintains a virtual scroll position lerped toward the native target each frame and applies `transform: translate3d` to the scroll container; `IO.ts` (IntersectionObserver wrapper) feeds in-view detection; `ScrollElement.ts` models each `data-scroll` element's progress/speed/direction/sticky state.
- **Attribute-driven effects:** elements declare `data-scroll`, `data-scroll-speed`, `data-scroll-delay`, `data-scroll-direction`, `data-scroll-position`, `data-scroll-sticky`, `data-scroll-target` in markup — behaviour is configuration in HTML, behaviour in TS.
- **Math utilities:** `packages/lib/utils/maths.ts` holds lerp/clamp helpers shared by core and tests; `styles/main.css` ships required CSS.
- **Lifecycle API:** `init`/`start`/`stop`/`destroy`, `on('scroll')` events, `scrollTo` programmatic scrolling (`types.ts` is the public contract).

### Implementation techniques and performance strategies

- One rAF loop updates virtual position + transforms; IntersectionObserver batches reveal callbacks instead of per-element scroll listeners.
- Transform-only scrolling keeps compositing on the GPU; virtual bounds prevent overscroll.
- `prefers-reduced-motion` should disable smoothing (consumer responsibility, documented pattern).

### Security considerations

- Transform-based scrolling can break `position: sticky/fixed` expectations and browser find-in-page semantics; anchor links (`#hash`) need `scrollTo` handling. No user-input HTML surface; still sanitise any CMS-injected attributes.

### Testing methodology

Vitest unit tests for core math/elements (`tests/{Core,ScrollElement,LocomotiveScroll,maths}.test.ts`); docs/demo/landing apps double as visual integration fixtures.

## Design patterns discovered

- **Virtual position + lerp:** decouple input events from rendered position for inertia.
- **Markup-as-configuration:** `data-scroll-*` attributes declare per-element motion.
- **Observer-driven states:** IO callbacks compute progress without scroll handlers.

## Limitations and trade-offs

- Hijacked scrolling harms usability/accessibility if over-applied (keyboard users, find-in-page, sticky UI) — the modern consensus is augmentation, not replacement, of native scroll.
- Pinning/stacking contexts interact poorly with transformed ancestors (containing-block rules).
- Mobile viewport dynamics (URL bar) need careful handling.

## Lessons learned

1. Smooth-scroll by transforming a container only when the design truly needs it; otherwise animate elements on native scroll (ScrollTrigger/IO) and keep native semantics.
2. Put per-element motion parameters in markup (`data-*`) so designers/CMS can tune without rebuilding JS.

## Practical applications

Agency/creative sites, portfolio storytelling, parallax campaigns (paired with GSAP ScrollTrigger).

## Recommendations (our guidance, not upstream claims)

- Prefer native scroll + ScrollTrigger for most products; use Locomotive-style smoothing only on bespoke one-off sites, and always honour `prefers-reduced-motion`.

## Important source links

- [README](https://github.com/locomotivemtl/locomotive-scroll/blob/main/README.md)
- [packages/lib/core/Core.ts](https://github.com/locomotivemtl/locomotive-scroll/blob/main/packages/lib/core/Core.ts)
- [packages/lib/core/IO.ts](https://github.com/locomotivemtl/locomotive-scroll/blob/main/packages/lib/core/IO.ts)
- [packages/lib/core/ScrollElement.ts](https://github.com/locomotivemtl/locomotive-scroll/blob/main/packages/lib/core/ScrollElement.ts)
- [packages/lib/types.ts](https://github.com/locomotivemtl/locomotive-scroll/blob/main/packages/lib/types.ts)
- [packages/lib/utils/maths.ts](https://github.com/locomotivemtl/locomotive-scroll/blob/main/packages/lib/utils/maths.ts)
