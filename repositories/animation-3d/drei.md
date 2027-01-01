# Repository Analysis: pmndrs/drei

| Field | Value |
| --- | --- |
| GitHub URL | https://github.com/pmndrs/drei |
| Owner | Poimandres (pmndrs) |
| Branch inspected | `master` (accessed 2027-01-01) |
| Availability | Active, not archived |
| License | MIT |
| Primary languages | TypeScript, React |
| Category | Animation and 3D engineering |
| Related skills | [`threejs-webgl`](../../skills/threejs-webgl/SKILL.md), [`animation-engineering`](../../skills/animation-engineering/SKILL.md), [`react-development`](../../skills/react-development/SKILL.md) |

## Main purpose

drei is the standard helper/component library for React Three Fiber: 150+ components and hooks (controls, environments, shaders, text, shadows, physics helpers) built on R3F/Three.js and small focused deps.

## Verified observations

### Technology stack and structure

- Yarn project with Storybook (`.storybook/`), `src/{core,web,helpers,materials,native}`, `src/index.ts` barrel; Chromatic config (`chromatic.config.json`); docs in `docs/`.
- `src/core/` includes `CameraControls`, `ArcballControls`, `Environment`, `ContactShadows`, `AccumulativeShadows`, `Text`/`Text3D`, `Float`, `Billboard`, `Bounds`, `Center`, `BBAnchor`, `Clone`, `Cloud`, `Caustics`, `Decal`, `Bvh`, `AdaptiveDpr`, `AdaptiveEvents`, `BakeShadows`, `CubeCamera`; `useTexture`/`useGLTF` helpers under `helpers/`; shader materials under `materials/`.

### Architecture

- **Helper-component pattern:** each helper wraps a Three/Three-examples object (controls, loaders, postprocessing passes) as a declarative R3F component with ref forwarding and automatic disposal.
- **Asset helpers:** `useGLTF`/`useTexture` (with `preload`) wrap Three's loaders with React Suspense + caching; `Environment` presets fetch HDRIs at runtime (network) with local `files`/`environment` overrides.
- **Performance helpers as components:** `AdaptiveDpr` drops DPR under load, `PerformanceMonitor` reports FPS/dips, `Bvh` accelerates raycasting with three-mesh-bvh, `Preload` warms assets before render.
- **Materials/shaders:** `materials/` ships ready shader materials composable with R3F `<mesh material>`.

### Implementation techniques and performance strategies

- Adaptive DPR/events trade pixel density for frame budget automatically — a guardrail for low-end GPUs.
- BVH-accelerated raycasting turns pointer picking over dense meshes from O(n) to near-logarithmic.
- Suspense asset loading keeps main-thread free during GLTF/HDR downloads.

### Security considerations

- Remote assets (GLTF/HDR/models) are fetched from URLs/drei presets: validate origins, pin versions, and apply CSP `img-src/connect-src`; never load user-supplied model URLs unvalidated (parser attack surface).

### Testing methodology

TypeScript type checking, Storybook stories per component, and Chromatic visual regression (`.storybook`, `chromatic.config.json`); no heavy unit suite — helpers are thin wrappers, verified mostly visually (documented gap).

## Design patterns discovered

- **Wrapper catalogue:** one component per Three capability, uniform R3F lifecycle.
- **Suspense-native loaders:** hooks that throw promises to React boundaries.
- **Runtime performance governors:** components that degrade fidelity under load.

## Limitations and trade-offs

- Preset assets hit external CDNs (HDRIs) — offline/air-gapped deployments must self-host.
- Thin-wrapper risk: upstream Three examples API changes ripple into drei props.
- Barrel imports can pull heavy deps; import per-component paths where available.

## Lessons learned

1. Wrap imperative ecosystem features as declarative components with lifecycle/disposal handled once.
2. Build performance degradation into components (adaptive DPR) instead of hoping users upgrade devices.
3. Self-host binary assets for production; runtime CDN presets are prototyping aids.

## Practical applications

Almost every R3F scene: controls, loading, text, shadows, environments, effects.

## Recommendations (our guidance, not upstream claims)

- Self-host Environment HDRIs and GLTFs in production; use presets only in prototypes.
- Add `AdaptiveDpr` + `PerformanceMonitor` early; tune budgets on low-end devices.

## Important source links

- [README](https://github.com/pmndrs/drei/blob/master/README.md)
- [src/core](https://github.com/pmndrs/drei/tree/master/src/core)
- [src/helpers](https://github.com/pmndrs/drei/tree/master/src/helpers)
- [src/index.ts](https://github.com/pmndrs/drei/blob/master/src/index.ts)
- [src/materials](https://github.com/pmndrs/drei/tree/master/src/materials)
