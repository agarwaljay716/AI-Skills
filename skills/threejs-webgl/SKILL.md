# Skill: threejs-webgl

## Skill description

Build performant browser 3D with Three.js directly or via React Three Fiber + drei: scene-graph discipline, buffer/instancing optimisation, materials/lighting, loaders, shaders (GLSL or TSL nodes), and GPU resource lifecycle (disposal, DPR, draw-call budgets).

## When to activate

- Any Three.js/R3F scene, viewer, configurator, data-viz, or shader work.
- Jank, memory leaks, context loss, or mobile GPU problems.
- Choosing direct Three.js vs R3F vs raw WebGL.

## Core concepts

- **Scene graph:** `Object3D` tree (meshes, groups, lights, cameras); transforms compose parent→child via `matrixWorld`.
- **Geometry is buffers:** `BufferGeometry` + typed-array attributes are the API; share geometries, instance repeated meshes (`InstancedMesh`), merge static geometry.
- **Materials/shaders:** built-in materials (MeshStandardMaterial etc.) cover most cases; custom `ShaderMaterial`/`onBeforeCompile` or TSL node graphs for bespoke effects.
- **Render loop discipline:** mutate objects in the frame callback (refs/`useFrame`), never via UI-framework state at 60fps; render on demand for static scenes.

## Technical explanations

### Minimal direct Three.js scene

```js
import * as THREE from 'three';
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(45, w / h, 0.1, 100);
const geo = new THREE.BoxGeometry(1, 1, 1);
const mat = new THREE.MeshStandardMaterial({ color: 0x6688ff, roughness: 0.4 });
const mesh = new THREE.Mesh(geo, mat);
scene.add(mesh, new THREE.DirectionalLight(0xffffff, 2));
renderer.setAnimationLoop(() => {
  mesh.rotation.y += dt * 0.5; // mutate, don't re-create
  renderer.render(scene, camera);
});
```
Dispose geometries/materials/textures and remove listeners on teardown; handle resize + `webglcontextlost`.

### R3F equivalent

```tsx
<Canvas frameloop="demand" dpr={[1, 2]}>
  <Suspense fallback={null}>
    <Model />{/* useGLTF via drei */}
  </Suspense>
  <Environment preset="city" />{/* self-host in prod */}
  <OrbitControls />
</Canvas>
```
`useFrame((state, delta) => { ref.current.rotation.y += delta })` mutates without re-render.

## Architecture patterns

- **Reconciler binding (R3F):** declarative JSX over Three objects with automatic disposal; imperative escape hatches via refs.
- **Suspense asset loading:** `useGLTF`/`useTexture` throw promises to boundaries; preload critical assets.
- **Performance governors:** adaptive DPR, `PerformanceMonitor`, demand frameloop, BVH raycasting (drei helpers).
- **Post-processing as passes:** EffectComposer chains (bloom/DO) — budget them; they dominate frame cost on mobile.

## Practical implementation techniques

- Cap `pixelRatio` (≤2, often 1.5 on mobile); measure `renderer.info.render.calls/triangles`.
- Frustum culling is automatic per-object; disable only for skinned/animated cases carefully.
- Lights: prefer few, baked/environment lighting (HDRI) over many dynamic lights.
- Text: troika/drei `Text` (SDF) instead of generating canvas textures per string.

## Best practices

- Share geometries/materials; clone only when per-instance variation is required.
- Compress geometries/textures (KTX2/DRACO/meshopt) for web delivery; stream progressively.
- Provide 2D/text fallback for canvas content (a11y + no-WebGL environments).

## Common mistakes

- Creating geometries/materials inside render/loop (GPU memory leak → tab crash).
- Thousands of individual meshes instead of instancing/merging (draw-call death).
- Uncapped DPR on retina/4K mobile GPUs.
- Loading user-supplied model URLs without validation (parser + SSRF surface).
- `powerPreference`/antialias fiddling instead of measuring actual bottlenecks.

## Performance considerations

- Budgets: aim < ~500 draw calls desktop, far fewer mobile; reuse programs/materials to cut state changes.
- Profile with Spector.js/DevTools: draw calls, triangles, texture memory, shader compile hitches (precompile/shader warm-up).
- Shadows: single cascade, tight shadow camera bounds, static shadow maps where possible.

## Security considerations

- Treat GLTF/texture/HDRI assets as untrusted parsers' input: pin origins, CSP `img-src/connect-src`, integrity where feasible.
- Never inject user strings into shader source; validate numeric uniforms.
- WebGL context limits: handle loss gracefully (`webglcontextlost` → restore UI).

## Testing guidance

- Typecheck with matching `@types/three` (three-ts-types); compile-check addon imports used.
- Visual regression screenshots (Playwright canvas capture) per scene state; FPS smoke test on throttled device profiles.
- Unit-test scene-graph logic (pure transforms) separately from rendering.

## Relevant GitHub references

- Three.js: https://github.com/mrdoob/three.js — [analysis](../../repositories/animation-3d/threejs.md)
- React Three Fiber: https://github.com/pmndrs/react-three-fiber — [analysis](../../repositories/animation-3d/react-three-fiber.md)
- drei: https://github.com/pmndrs/drei — [analysis](../../repositories/animation-3d/drei.md)
- three-ts-types: https://github.com/three-types/three-ts-types — [analysis](../../repositories/animation-3d/three-ts-types.md)
- Zustand (R3F store): https://github.com/pmndrs/zustand — [analysis](../../repositories/animation-3d/zustand.md)

## Further learning resources

- [`code-examples/threejs/`](../../code-examples/README.md), Three.js manual/examples, WebGPU/TSL docs in-repo.
