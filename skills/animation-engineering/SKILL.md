# Skill: animation-engineering

## Skill description

Design and implement purposeful, performant web animation: CSS transitions/keyframes for simple state changes, Motion (Framer) for React gestures/layout/spring physics, GSAP for timelines/scroll-driven scenes — always transform/opacity-only, reduced-motion aware, and driven outside render loops.

## When to activate

- Adding micro-interactions, page/shared-element transitions, or scroll storytelling.
- Choosing CSS vs Motion vs GSAP vs WAAPI.
- Fixing jank, layout thrash, or motion-sickness/accessibility issues.

## Core concepts

- **Animate transforms & opacity only** (`transform`, `opacity`) — compositor-thread properties; animating `width/top/margin` forces layout/paint per frame.
- **Spring vs tween:** springs (stiffness/damping) retarget mid-gesture and feel physical (Motion); tweens suit choreographed sequences (GSAP timelines).
- **Orchestration as data:** variants (Motion) or timelines (GSAP position parameters) describe sequences declaratively instead of nested timeouts/promises.
- **Reduced motion is a feature:** `prefers-reduced-motion` disables decorative motion and replaces parallax with fades/crossfades.

## Technical explanations

### Choose your tool

| Situation | Tool |
| --- | --- |
| Hover/focus/state flips, small | CSS transitions |
| React gestures, layout/shared-element, exit animations | Motion (`motion/react`) |
| Complex sequenced scenes, ScrollTrigger pinning/scrubbing, SVG drawing | GSAP + plugins |
| Smooth-scroll marketing site | Native scroll + ScrollTrigger (avoid hijacked scroll) |
| One-off CSS-only effects (marquee, shimmer) | CSS keyframes |

### Motion value pattern (no re-render animation)

```tsx
const x = useMotionValue(0);
const springX = useSpring(x, { stiffness: 120, damping: 20 });
useEffect(() => {
  const unsub = springX.on('change', v => { ref.current!.style.transform = `translateX(${v}px)`; });
  return unsub;
}, [springX]);
```
Values update outside React render; components subscribe without re-rendering 60×/s.

### GSAP timeline pattern

```js
const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
tl.from('.hero-title span', { yPercent: 110, stagger: 0.06, duration: 0.9 })
  .from('.hero-cta', { opacity: 0, y: 16 }, '-=0.4');
```
In React, scope with `gsap.context()` + revert cleanup.

## Architecture patterns

- **Central clock:** one shared rAF ticker (Motion frameloop / GSAP ticker) batches all animation work per frame.
- **Variant state graphs:** named states (`hidden/show/exit`) + orchestration (`staggerChildren`, `when`) instead of imperative sequencing.
- **Scroll progress mapping:** `useScroll` + `useTransform` map scroll position → transforms (progress bars, parallax) without scroll listeners per element.
- **FLIP:** measure first/last geometry, invert with transform, play — the basis of Motion `layout` and GSAP Flip.

## Practical implementation techniques

- Stagger small groups (≤ ~8 items) with decreasing increments; long linear staggers feel laggy.
- Exit animations need presence management (`AnimatePresence` in Motion; manual timeline reverse in GSAP).
- Pause offscreen animations (IntersectionObserver/`whileInView`) to save battery.
- SVG line drawing via `pathLength` (Motion) / DrawSVG (GSAP) — set `strokeDasharray` techniques correctly.

## Best practices

- Duration: micro-interactions 150–300ms; page transitions ≤ 400ms; never block input waiting for animation.
- Ease-out for entering elements, ease-in-out for moving, springs for gestures.
- Test on low-end Android / throttled CPU (4× slowdown) before shipping heavy scenes.

## Common mistakes

- Animating layout properties; `setState` per frame for animation values.
- Nested timeouts instead of timelines/variants (un-cancelable, drift).
- Forgetting cleanup (GSAP contexts, Motion subscriptions) → leaks on unmount/StrictMode.
- Decorative parallax without reduced-motion fallback; hijacked scroll harming find-in-page/keyboard users.
- Animating on the main thread heavy filters (`blur`/`shadow`) per frame.

## Performance considerations

- `will-change` sparingly (hint, not permanent); promote only during animation.
- Prefer `transform` (GPU) and avoid repaint-heavy filters; cap DPR in canvas/WebGL pieces.
- Bundle tiers: Motion mini/async or GSAP core-only for content pages.

## Security considerations

- Animated containers render text as text (no raw HTML injection paths); split-text utilities must not parse user HTML.
- Third-party animation presets/CDN assets: pin versions, review installed source (copy-first kits).

## Testing guidance

- Unit-test variant/timeline *specifications* (state graphs, durations) as data.
- Visual regression (Storybook/Chromatic-style) for key scenes; manual reduced-motion + keyboard pass.
- Profile frame times in DevTools Performance panel; assert no long tasks during animations.

## Relevant GitHub references

- Motion: https://github.com/motiondivision/motion — [analysis](../../repositories/animation-3d/motion.md)
- GSAP: https://github.com/greensock/GSAP — [analysis](../../repositories/animation-3d/gsap.md)
- Motion Primitives: https://github.com/ibelick/motion-primitives — [analysis](../../repositories/ui-ux/motion-primitives.md)
- Locomotive Scroll: https://github.com/locomotivemtl/locomotive-scroll — [analysis](../../repositories/animation-3d/locomotive-scroll.md)

## Further learning resources

- [`architecture-patterns/animation-approaches.md`](../../architecture-patterns/animation-approaches.md), [`code-examples/animation/`](../../code-examples/README.md), CSS `prefers-reduced-motion` (MDN).
