# Animation Approaches — Motion vs GSAP vs CSS vs Scroll Systems

Distilled from verified analyses of Motion, GSAP, Motion Primitives, and Locomotive Scroll.

## Comparison

| Dimension | CSS transitions/keyframes | Motion (motion/react) | GSAP |
| --- | --- | --- | --- |
| Model | Declarative states in stylesheets | Variants (named states) + gestures + springs | Tweens + timelines (position parameters) |
| Physics | Easing curves only | Springs (stiffness/damping), velocity-aware retargeting | Easing + physics plugins (Inertia, Physics2D) |
| Layout/shared-element | Manual FLIP | Built-in (`layout`/`layoutId`, projection) | Flip plugin (capture state → animate) |
| Exit animations | Hard (JS coordination) | `AnimatePresence` built-in | Timeline reverse/hide callbacks |
| Scroll effects | Scroll-driven animations (growing) | `useScroll`/`useTransform`/`whileInView` | ScrollTrigger (pin/scrub/batch) — most powerful |
| Framework coupling | None | React binding over `motion-dom` engine (+ vanilla) | Framework-agnostic imperative DOM |
| Bundle | 0 | Tiered (mini/dom/async/full) | Core + per-plugin imports |
| Cleanup | n/a | React lifecycle | `gsap.context()` revert required |

## Verified architectural evidence

- **Motion:** layered engine/binding split (`motion-dom` frameloop/value/gestures/projection vs `framer-motion` React proxy); MotionValues update outside render; single shared rAF loop; tiered bundles (`dom-mini`, `async`).
- **GSAP:** central ticker numeric interpolation; plugin registration (`ScrollTrigger`, `Flip`, `Draggable`, `DrawSVG`, `SplitText`, `MorphSVG`, `MotionPath`); timelines as data (`">"`/`"-=0.2"` positions, labels). Licence varies per plugin — verify.
- **Motion Primitives:** copy-first React primitives over Motion — preset/variant APIs (`blur/fade/scale/slide`), per-segment text splitting, 33 core components; beta, visually verified upstream.
- **Locomotive Scroll:** virtual scroll position (lerp) + `translate3d` container + IntersectionObserver elements with `data-scroll-*` markup config. Modern guidance: prefer native scroll + ScrollTrigger/IO; hijacked scroll harms find-in-page/keyboard/sticky semantics.

## Decision rules

1. **State flips/hover/focus → CSS.** Zero JS, compositor-friendly.
2. **React product UI: gestures, layout, exits, springs → Motion.** Values outside render; variants as state graphs.
3. **Choreographed scenes, scroll storytelling, SVG drawing/morphing, drag physics → GSAP (+ ScrollTrigger/Flip/plugins).** Timeline-as-data wins for sequenced scenes.
4. **Micro-interaction catalogue in React → Motion Primitives-style copied components** (pin + snapshot-test variants).
5. **Smooth scroll:** only for bespoke creative sites; otherwise native scroll + IO/ScrollTrigger. Always honour `prefers-reduced-motion`.

## Shared rules (all verified sources agree)

- Animate `transform`/`opacity` only; never layout properties per frame.
- One shared clock (frameloop/ticker) batches work; no per-component rAFs/listeners.
- Sequence as data (variants/timelines), with cleanup (`revert`, unsubscribe) on unmount and StrictMode-safe.
- Durations: micro 150–300ms, page ≤400ms; ease-out entry, springs for gestures; test on throttled devices.
- Reduced-motion variants are part of the design, not an afterthought.

## Common mistakes

- `setState` per frame; nested timeouts instead of timelines; animating `width/top`.
- GSAP without context cleanup (leaks, double effects); Motion layout on huge trees (measure cost).
- Decorative parallax blocking content/keyboard users; ScrollTrigger pinning causing CLS.

## Related

- [Motion analysis](../repositories/animation-3d/motion.md) · [GSAP analysis](../repositories/animation-3d/gsap.md) · [Motion Primitives analysis](../repositories/ui-ux/motion-primitives.md) · [animation-engineering skill](../skills/animation-engineering/SKILL.md)
