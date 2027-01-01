# Repository Analysis: pmndrs/react-three-fiber

| Field | Value |
| --- | --- |
| GitHub URL | https://github.com/pmndrs/react-three-fiber |
| Owner | Poimandres (pmndrs) |
| Branch inspected | `master` (accessed 2027-01-01) |
| Availability | Active, not archived |
| License | MIT |
| Primary languages | TypeScript, React |
| Category | Animation and 3D engineering |
| Related skills | [`threejs-webgl`](../../skills/threejs-webgl/SKILL.md), [`animation-engineering`](../../skills/animation-engineering/SKILL.md), [`react-development`](../../skills/react-development/SKILL.md) |

## Main purpose

React Three Fiber (R3F) is a React reconciler for Three.js: declarative JSX components (`<mesh>`, `<boxGeometry>`) that construct and mutate a Three.js scene graph with React lifecycle, plus hooks (`useFrame`) for the render loop.

## Verified observations

### Technology stack and structure

- Monorepo: `packages/{fiber,shared,test-renderer,eslint-plugin}`, `example/`, `docs/`; Jest config, Babel; peer Three.js version ranges checked by `three-types.ts` (`packages/fiber/src/three-types.ts`).
- `packages/fiber/src/` contains `core/` (reconciler, store, events), `web/` (Canvas + DOM event wiring), `native.tsx` entry, `index.tsx` public API.

### Architecture

- **Custom reconciler host:** R3F implements React's host-config interface over Three.js objects — attaching/detaching children, applying props differently (direct assignment vs `.set()`), and disposing resources on unmount (`core/`).
- **External store + imperative loop:** canvas state lives in a Zustand store (same ecosystem); `useFrame(cb, priority)` subscribes callbacks executed each frame in priority order, bypassing React re-renders for per-frame updates.
- **Event system:** pointer events on meshes are raycast-driven (`web/events`), with priority and stopPropagation semantics mirroring the DOM.
- **Canvas abstraction:** `<Canvas>` owns renderer, camera, size/DPR, and the continuous render loop; `frameloop` props (`always`/`demand`/`never`) control continuous vs on-demand rendering.

### Implementation techniques and performance strategies

- `frameloop="demand"` renders only on `invalidate()` — huge battery/GPU savings for static scenes.
- Refs + `useFrame` mutate Three objects directly per frame; React state changes are reserved for discrete UI changes (no 60fps re-render).
- Automatic disposal (unless `dispose={null}`) frees geometries/materials/textures on unmount, preventing GPU memory leaks.

### Security considerations

- WebGL contexts are a finite browser resource; cap DPR (`dpr={[1,2]}`), dispose geometries, and handle context loss. Never render untrusted model URLs without validation (asset fetching is app responsibility).

### Testing methodology

Jest unit tests (`packages/test-renderer` for reconciler behaviour without WebGL), type tests for JSX intrinsic elements, and `example/` apps as integration fixtures.

## Design patterns discovered

- **Reconciler-as-binding:** reuse React's programming model for an imperative engine instead of inventing a parallel one.
- **Priority-ordered frame subscriptions:** middleware-like `useFrame` ordering replaces ad-hoc rAF chains.
- **Declarative diffing of imperative objects:** props diff → targeted Three mutations.

## Limitations and trade-offs

- Heavy geometry/material creation must be memoized/ref-managed by the developer.
- Three's object model leaks through everywhere (you must learn both React and Three).
- SSR requires care: Canvas is client-only; wrap in dynamic imports on the server.

## Lessons learned

1. Bind imperative engines via reconcilers/host-configs rather than wrapper components with `useEffect` soup.
2. Keep per-frame mutation outside the UI framework's render cycle (refs + loop subscriptions).
3. Make disposal automatic-but-overridable; GPU/resource leaks are the default failure mode otherwise.

## Practical applications

React-integrated 3D product viewers, configurators, data-viz, and interactive scenes.

## Recommendations (our guidance, not upstream claims)

- Use `frameloop="demand"` + `invalidate()` for static/interaction-driven scenes; reserve `always` for continuous animation.
- Memoize geometries/materials; dispose explicitly in long-lived apps with dynamic content.

## Important source links

- [readme.md](https://github.com/pmndrs/react-three-fiber/blob/master/readme.md)
- [packages/fiber/src/index.tsx](https://github.com/pmndrs/react-three-fiber/blob/master/packages/fiber/src/index.tsx)
- [packages/fiber/src/core](https://github.com/pmndrs/react-three-fiber/tree/master/packages/fiber/src/core)
- [packages/fiber/src/web](https://github.com/pmndrs/react-three-fiber/tree/master/packages/fiber/src/web)
- [packages/fiber/src/three-types.ts](https://github.com/pmndrs/react-three-fiber/blob/master/packages/fiber/src/three-types.ts)
