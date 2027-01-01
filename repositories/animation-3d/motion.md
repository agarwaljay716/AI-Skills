# Repository Analysis: motiondivision/motion

| Field | Value |
| --- | --- |
| GitHub URL | https://github.com/motiondivision/motion |
| Owner | Motion (formerly Framer) |
| Branch inspected | `main` (accessed 2027-01-01) |
| Availability | Active, not archived |
| License | MIT |
| Primary languages | TypeScript |
| Category | Animation and 3D engineering |
| Related skills | [`animation-engineering`](../../skills/animation-engineering/SKILL.md), [`frontend-engineering`](../../skills/frontend-engineering/SKILL.md), [`react-development`](../../skills/react-development/SKILL.md) |

## Main purpose

Motion (formerly Framer Motion) is a production animation library for React and vanilla JS: spring/set-time-based animations, gestures, layout animations, scroll/viewport triggers, and SVG path drawing, split into `motion-dom`, `motion-utils`, and framework packages.

## Verified observations

### Technology stack and structure

- Yarn monorepo (`.yarnrc.yml`); packages: `config`, `framer-motion`, `motion`, `motion-dom`, `motion-utils`; agent docs `AGENTS.md`/`CLAUDE.md`.
- `packages/motion-dom/src/` contains `animation/`, `gestures/`, `frameloop/`, `projection/`, `layout/`, `render/`, `value/` (MotionValue), `events/`, `view/`, `resize/`, `scope/`, `stats/`; `packages/framer-motion/src/` contains `components/`, `motion/` (the `motion.*` proxy), `context/`, `gestures` hooks, `projection`, `render`, `value`, plus entry points `index.ts`, `dom.ts`, `dom-mini.ts`, `mini.ts`, `m.ts`, `async.ts`, `client.ts`.

### Architecture

- **Layered architecture:** `motion-dom` is the framework-agnostic engine (animation loop, value interpolation, gesture recognisers, layout projection); `framer-motion` binds it to React (`motion.div`, `AnimatePresence`, `useMotionValue`, `useTransform`, `useSpring`, `useInView`, `useScroll`).
- **Declarative variant system:** components declare `variants` (named states) + `animate`/`whileHover`/`whileTap`/`exit` props; orchestration (`staggerChildren`, `delayChildren`, `when`) composes sequences without imperative timelines.
- **Projection/layout animation:** `layout`/`layoutId` props measure boxes before/after mutations and animate transforms (FLIP technique) for shared-element transitions (`projection/` in motion-dom).
- **Tree-shaken entry points:** `dom-mini.ts`/`mini.ts` export a reduced feature set; `async.ts` lazy-loads the full feature bundle, trading first-paint size for deferred code.

### Implementation techniques and performance strategies

- A single shared `frameloop` (requestAnimationFrame scheduler, `frameloop/` in motion-dom) batches all animations per frame, avoiding per-component rAF/event listeners.
- MotionValues are standalone observable values updated outside React render, so 60fps animations don't re-render component trees; `useTransform` derives values without state.
- Spring physics (stiffness/damping/mass) produce interruptible, velocity-aware motion that retargets mid-flight.

### Security considerations

- Scroll/pointer listeners are passive where possible; consumers must avoid animating layout-triggering properties (`width/top`) and should respect `prefers-reduced-motion` (`useReducedMotion`).
- SVG `pathLength` drawing and layout projection read DOM geometry — never feed untrusted markup into animated containers expecting sanitised behaviour.

### Testing methodology

Jest tests in `packages/framer-motion/src/__tests__/` + `jest.setup.tsx`, and `motion-dom` unit tests; `AGENTS.md` guards the motion-dom/framer-motion split for contributors.

## Design patterns discovered

- **Engine/binding split:** one animation core, multiple framework bindings.
- **Value-without-render:** external MotionValue store + `useTransform` derivation.
- **Variant orchestration:** declarative state graphs for sequences.
- **Feature-tiered bundles:** mini/dom/full/async entry points.

## Limitations and trade-offs

- Bundle size is the main cost; the mini/async tiers exist precisely because full Motion is heavy for content sites.
- Layout animations require measuring DOM; misused on large trees they cost frames.
- API surface breadth (gestures, scroll, layout, values) has a learning curve vs CSS transitions.

## Lessons learned

1. Drive high-frequency animation from external observable values, never from React state per frame.
2. One shared rAF loop beats dozens of component-local loops (jank, battery, listener leaks).
3. Offer reduced bundles for leaf usage and async-load the rest — tier features by cost.

## Practical applications

Product micro-interactions, page transitions, gesture-driven UI, scroll storytelling in React/vanilla apps.

## Recommendations (our guidance, not upstream claims)

- Start from `motion/react` (full) for app UI; use dom-mini/async tiers for marketing pages; gate decorative motion behind `prefers-reduced-motion`.

## Important source links

- [README](https://github.com/motiondivision/motion/blob/main/README.md)
- [AGENTS.md](https://github.com/motiondivision/motion/blob/main/AGENTS.md)
- [packages/motion-dom/src](https://github.com/motiondivision/motion/tree/main/packages/motion-dom/src)
- [packages/framer-motion/src/index.ts](https://github.com/motiondivision/motion/blob/main/packages/framer-motion/src/index.ts)
- [packages/framer-motion/src/dom-mini.ts](https://github.com/motiondivision/motion/blob/main/packages/framer-motion/src/dom-mini.ts)
- [packages/framer-motion/src/motion](https://github.com/motiondivision/motion/tree/main/packages/framer-motion/src/motion)
