# Repository Analysis: mrdoob/three.js

| Field | Value |
| --- | --- |
| GitHub URL | https://github.com/mrdoob/three.js |
| Owner | mrdoob |
| Branch inspected | `dev` (accessed 2027-01-01) |
| Availability | Active, not archived |
| License | MIT |
| Primary languages | JavaScript (ES modules) |
| Category | Animation and 3D engineering |
| Related skills | [`threejs-webgl`](../../skills/threejs-webgl/SKILL.md), [`animation-engineering`](../../skills/animation-engineering/SKILL.md), [`performance-optimization`](../../skills/performance-optimization/SKILL.md) |

## Main purpose

Three.js is the foundational WebGL/WebGPU 3D library: scene graph (`Scene`, `Object3D`), cameras, geometries, materials/shaders, lights, loaders, and renderers (WebGLRenderer, evolving WebGPU/TSL node system) used directly or via React Three Fiber.

## Verified observations

### Technology stack and structure

- ES-module package (`src/Three.js` barrel + subpath entries `Three.Core.js`, `Three.WebGPU.js`, `Three.TSL.js`, `Three.Nodes.js`, `Three.Legacy.js`); `build/` outputs; `examples/` (hundreds of HTML demos + `jsm/` addons); `docs/`, `manual/`, `editor/`; `llms.txt` agent-facing index; ESLint flat config; `AGENTS.md`.
- Core layout: `src/core/` (`Object3D.js`, `BufferGeometry.js`, `BufferAttribute.js`, `Raycaster.js`, `RenderTarget.js`, `EventDispatcher.js`, `Clock.js`/`Timer.js`, instanced/interleaved buffers), `src/{cameras,geometries,materials,objects,renderers,scenes,lights,textures,animation,audio,extras,helpers}`.

### Architecture

- **Scene graph:** `Object3D` tree with local/world matrix composition (`updateMatrixWorld`), layers, and traversal; everything renderable extends it.
- **Buffer-centric geometry:** `BufferGeometry` + typed-array `BufferAttribute`s (+ `InstancedBufferAttribute`/`InterleavedBuffer`) upload once and draw many times.
- **Renderer abstraction:** `WebGLRenderer` (state-sorted draw calls, shader compilation via `WebGLProgram`, capability detection) and the node-based WebGPU/TSL system (`Three.TSL.js` — composable shader nodes replacing hand-written GLSL strings).
- **Addon ecosystem in-tree:** `examples/jsm/` ships controls, loaders (GLTFLoader), postprocessing, environments — the de-facto standard library, typed by three-ts-types (separate analysis).

### Implementation techniques and performance strategies

- Draw-call discipline is the core performance game: merge/instance geometry (`InstancedMesh`), reuse geometries/materials, cap pixel ratio.
- Typed arrays + buffer sharing keep CPU→GPU uploads minimal; dirty-flag updates re-upload only changed buffers.
- Frustum culling per-object (boundingSphere) and layer masking skip off-screen work by default.

### Security considerations

- `SECURITY.md` present. Loaders (GLTF/OBJ/texture) parse external files: validate sources/CSP, set `crossOrigin` deliberately, and never eval shader strings from untrusted input; size/timeout remote assets.

### Testing methodology

No conventional unit-test suite at repo root; correctness is enforced by hundreds of runnable examples (`examples/*.html`), the editor app, and manual/visual review — a deliberate upstream trade-off documented here. Type safety is externalised to `@types/three` (three-ts-types).

## Design patterns discovered

- **Object3D scene graph:** uniform transform/hierarchy protocol for everything.
- **Data-oriented buffers:** typed arrays are the API, not a hidden optimisation.
- **Node-graph shaders (TSL):** compose materials as data instead of string-templated GLSL.

## Limitations and trade-offs

- Steep learning curve (math, GPU pipeline, shader concepts) compared with DOM animation.
- WebGPU/TSL is a moving target vs stable WebGLRenderer habits; examples favour the newest paths, docs lag in places.
- No bundled a11y: canvas content needs text alternatives provided by the app.

## Lessons learned

1. Make the low-level data layout (buffers) the public API — performance then comes naturally to users.
2. Ship examples as the executable specification when unit tests are impractical (interactive graphics).
3. Compose shaders as node graphs to get reuse + tooling instead of string concatenation.

## Practical applications

All browser 3D: product viewers, games, data-viz, AR/web immersive, creative sites (usually via R3F/drei in React).

## Recommendations (our guidance, not upstream claims)

- Instance/merge repeated geometry, share materials, cap DPR, and profile draw calls (`renderer.info`) before optimising shaders.

## Important source links

- [README](https://github.com/mrdoob/three.js/blob/dev/README.md)
- [SECURITY.md](https://github.com/mrdoob/three.js/blob/dev/SECURITY.md)
- [AGENTS.md](https://github.com/mrdoob/three.js/blob/dev/AGENTS.md)
- [src/core/Object3D.js](https://github.com/mrdoob/three.js/blob/dev/src/core/Object3D.js)
- [src/core/BufferGeometry.js](https://github.com/mrdoob/three.js/blob/dev/src/core/BufferGeometry.js)
- [src/Three.js](https://github.com/mrdoob/three.js/blob/dev/src/Three.js)
- [src/Three.TSL.js](https://github.com/mrdoob/three.js/blob/dev/src/Three.TSL.js)
- [examples](https://github.com/mrdoob/three.js/tree/dev/examples)
