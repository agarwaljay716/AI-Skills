# Repository Analysis: greensock/GSAP

| Field | Value |
| --- | --- |
| GitHub URL | https://github.com/greensock/GSAP |
| Owner | GreenSock |
| Branch inspected | `master` (accessed 2027-01-01) |
| Availability | Active, not archived |
| License | See in-repo licence file (GitHub API reports no SPDX identifier; GSAP historically ships free core/plugins with some premium plugins gated — verify per plugin before redistribution) |
| Primary languages | JavaScript, TypeScript (types) |
| Category | Animation and 3D engineering |
| Related skills | [`animation-engineering`](../../skills/animation-engineering/SKILL.md), [`frontend-engineering`](../../skills/frontend-engineering/SKILL.md), [`performance-optimization`](../../skills/performance-optimization/SKILL.md) |

## Main purpose

GSAP (GreenSock Animation Platform) is a framework-agnostic JavaScript animation engine: tweens, timelines, easing, and a plugin ecosystem (ScrollTrigger, Draggable, Flip, SplitText, DrawSVG, MorphSVG, MotionPath, physics plugins) operating on DOM/CSS/SVG/canvas/objects.

## Verified observations

### Technology stack and structure

- Repo layout: `src/` (plugin sources: `CSSPlugin.js`, `ScrollTrigger.js`, `Draggable.js`, `Flip.js`, `SplitText.ts`, `DrawSVGPlugin.js`, `MorphSVGPlugin.js`, `MotionPathPlugin.js`, `Physics2DPlugin.js`, `InertiaPlugin.js`, `ScrollSmoother.js`, `ScrambleTextPlugin.js`, `Observer.js`, `EasePack.js`, `CustomEase.js`), `esm/` (module builds), `dist/` (UMD bundles), `types/` (TypeScript definitions).

### Architecture

- **Tween/timeline core:** `gsap.to/from/fromTo` interpolate properties with `ease` functions; timelines (`gsap.timeline()`) sequence/overlap tweens with labels, position parameters, and callbacks — declarative sequencing independent of frameworks.
- **Plugin architecture:** plugins register via `gsap.registerPlugin(...)`; CSSPlugin handles CSS transforms/attributes with matrix parsing and `_gsap` caching; ScrollTrigger (`src/ScrollTrigger.js`) drives scrubbed/pinned/triggered animations from scroll position with batching and `ScrollTrigger.refresh()`.
- **Utility plugins as features:** Flip (FLIP layout transitions by capturing state), Draggable+Inertia, MotionPath (move along paths), DrawSVG (stroke line drawing), SplitText (chars/words/lines splitting), Observer (normalised pointer/visibility events).

### Implementation techniques and performance strategies

- GSAP ticks all tweens on its own rAF-driven ticker (configurable fps/lag smoothing), interpolating raw numeric values — no per-frame framework renders.
- Transform handling and `force3D` hints promote compositor-friendly transforms; `invalidateOnRefresh`/`invalidate()` recompute tween end values on resize.
- ScrollTrigger batches triggers and uses a single scroll listener + rAF-synced updates, avoiding scroll-jank patterns.

### Security considerations

- `SECURITY.md` present upstream. Plugin surface (SplitText innerHTML splitting, ScrambleText) operates on DOM text: treat content as text nodes; sanitise any HTML injected into animated containers. Premium-plugin files must respect their licence terms.

### Testing methodology

In-repo: `types/` tests, manual/demo pages, and CI checks on build outputs (`esm`/`dist` parity); verification is primarily visual/demo-based upstream, with the typed API surface as the main contract (documented here as observed, not assumed).

## Design patterns discovered

- **Timeline sequencing:** position-based scheduling (`">"`, `"-=0.2"`, labels) composes complex scenes declaratively.
- **Plugin registration:** capabilities bolt onto a stable core without forking it.
- **Ticker centralisation:** one clock drives every tween/plugin.

## Limitations and trade-offs

- Licence complexity (free vs premium plugins) requires per-plugin verification — a real procurement step.
- Imperative DOM code needs disciplined cleanup (`ctx.revert()` / `killAll`) in component frameworks (React StrictMode double-effects bite).
- ScrollTrigger pinning alters layout flow; careless pinning causes cumulative layout shift.

## Lessons learned

1. A central ticker + numeric interpolation decouples animation from any UI framework's render cycle.
2. Expose sequencing as data (timelines with position parameters) — timelines are diffable, testable specifications of motion.
3. Capture-measure-animate (Flip) generalises shared-element transitions beyond any one library.

## Practical applications

Scroll-driven marketing/storytelling, SVG illustration animation, draggable interfaces, complex sequenced product tours, framework-agnostic animation in any stack.

## Recommendations (our guidance, not upstream claims)

- Wrap GSAP in `gsap.context()`/React cleanup with revert; verify plugin licences before shipping; prefer transforms/opacity for scroll work.

## Important source links

- [README](https://github.com/greensock/GSAP/blob/master/README.md)
- [SECURITY.md](https://github.com/greensock/GSAP/blob/master/SECURITY.md)
- [src/ScrollTrigger.js](https://github.com/greensock/GSAP/blob/master/src/ScrollTrigger.js)
- [src/Flip.js](https://github.com/greensock/GSAP/blob/master/src/Flip.js)
- [src/CSSPlugin.js](https://github.com/greensock/GSAP/blob/master/src/CSSPlugin.js)
- [esm](https://github.com/greensock/GSAP/tree/master/esm)
- [types](https://github.com/greensock/GSAP/tree/master/types)
