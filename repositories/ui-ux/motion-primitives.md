# Repository Analysis: ibelick/motion-primitives

| Field | Value |
| --- | --- |
| GitHub URL | https://github.com/ibelick/motion-primitives |
| Owner | ibelick |
| Branch inspected | `main` (accessed 2027-01-01) |
| Availability | Active, not archived (beta status per README) |
| License | MIT |
| Primary languages | TypeScript, React |
| Category | UI/UX and component engineering |
| Related skills | [`animation-engineering`](../../skills/animation-engineering/SKILL.md), [`ui-ux-design`](../../skills/ui-ux-design/SKILL.md), [`react-development`](../../skills/react-development/SKILL.md) |

## Main purpose

Motion Primitives is a collection of animated React components and effects (text effects, dialogs, sliders, magnetic buttons, scroll progress, etc.) built on `motion` (formerly Framer Motion) and distributed via a CLI/registry similar to shadcn/ui.

## Verified observations

### Technology stack and structure

- Next.js + TypeScript + Tailwind CSS project. Core dependency: `motion` (imported as `motion/react`).
- `components/core/` contains 33 components: `accordion`, `animated-background`, `animated-group`, `animated-number`, `border-trail`, `carousel`, `cursor`, `dialog`, `disclosure`, `dock`, `glow-effect`, `image-comparison`, `in-view`, `infinite-slider`, `magnetic`, `morphing-dialog`, `morphing-popover`, `progressive-blur`, `scroll-progress`, `sliding-number`, `spinning-text`, `spotlight`, `text-effect`, `text-loop`, `text-morph`, `text-roll`, `text-scramble`, `text-shimmer`, `text-shimmer-wave`, `tilt`, `toolbar-dynamic`, `toolbar-expandable`, `transition-panel`.
- `components/ui/` and `components/website/` hold supporting UI and docs-site components.
- `cli/src/index.ts` implements the installation CLI; `scripts/registry-build.ts` builds the registry; `package.json` exposes `motion-primitives` CLI entry.
- README describes the project as beta and documents CLI installation (`npx motion-primitives@latest add ...`).

### Architecture

- **Registry distribution:** components are installed as source files via CLI, mirroring the shadcn/ui copy-first model. Users own the installed code.
- **Motion-based primitives:** components compose `motion`, `AnimatePresence`, `Variants`, `Transition`, and `TargetAndTransition` from `motion/react`.
- **Example — `components/core/text-effect.tsx`:** exports `TextEffectProps` with `per: 'word' | 'char' | 'line'`, `preset: 'blur' | 'fade-in-blur' | 'scale' | 'fade' | 'slide'`, `delay`, `speedReveal`, `speedSegment`, `trigger`, `onAnimationComplete`, `onAnimationStart`, `segmentWrapperClassName`, `containerTransition`, `segmentTransition`. Default stagger times: `char: 0.03`, `word: 0.05`, `line: 0.1`. Default container variants use `staggerChildren: 0.05` with `staggerDirection: -1` on exit. Segments are wrapped for per-segment styling.
- **Shared utilities:** `cn` from `@/lib/utils` (clsx + tailwind-merge pattern) for class composition.

### Implementation techniques and performance strategies

- Variant-driven animation: container/item variants with stagger orchestrate complex sequences declaratively.
- `AnimatePresence` for enter/exit transitions (dialogs, popovers, disclosures).
- `in-view` and `scroll-progress` use IntersectionObserver/scroll listeners with `motion`'s `useScroll`/`useInView` for scroll-triggered effects.
- `magnetic` and `tilt` use pointer-move transforms with spring physics for tactile micro-interactions.
- `animated-number` / `sliding-number` animate numeric transitions without layout thrash by transforming digit strips.

### Security considerations

- Components are client-side (`'use client'`) and render user-provided `children` strings; text effects split strings into segments — ensure user input is treated as text, not HTML, to avoid injection.
- CLI installs source files; review registry sources before installation, as with any copy-first system.

### Testing methodology

- No colocated unit tests were found in `components/core/`; verification is primarily via the docs website (`components/website/`) and visual review. This is a notable gap compared with shadcn/ui's fixture tests.

## Design patterns discovered

- **Copy-first animated primitives:** install source, own the code, customize freely.
- **Variant orchestration:** container/item variants + stagger for sequenced animations.
- **Preset-driven effects:** named presets (`blur`, `fade-in-blur`, `scale`, `fade`, `slide`) reduce API surface.
- **Per-segment text splitting:** word/char/line segmentation with wrapper classes for fine-grained styling.

## Limitations and trade-offs

- Beta status: APIs may change without major-version guarantees.
- No unit tests in the core components; regressions are caught visually.
- Heavy reliance on `motion` — bundle size and runtime cost should be measured for low-end devices.
- Text splitting assumes Latin-script segmentation; complex scripts (CJK, Arabic) need care.

## Lessons learned

1. Preset + variant APIs make complex animations approachable without exposing raw keyframes.
2. Copy-first distribution works well for effects that teams want to tweak per product.
3. Lack of tests is a risk for animation libraries; at minimum, snapshot variant objects and test trigger logic.

## Practical applications

- Landing-page text reveals, morphing dialogs, magnetic buttons, scroll-progress indicators.
- Micro-interactions in dashboards and marketing sites.

## Recommendations (our guidance, not upstream claims)

- Pin the CLI/registry version; review installed source before committing.
- Measure `motion` bundle impact and prefer CSS transforms/opacity for simple effects.
- Add snapshot tests for variant definitions when vendoring components.

## Important source links

- [README](https://github.com/ibelick/motion-primitives/blob/main/README.md)
- [components/core/text-effect.tsx](https://github.com/ibelick/motion-primitives/blob/main/components/core/text-effect.tsx)
- [components/core/](https://github.com/ibelick/motion-primitives/tree/main/components/core)
- [cli/src/index.ts](https://github.com/ibelick/motion-primitives/blob/main/cli/src/index.ts)
- [scripts/registry-build.ts](https://github.com/ibelick/motion-primitives/blob/main/scripts/registry-build.ts)
