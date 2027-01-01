# Repository Analysis: three-types/three-ts-types

| Field | Value |
| --- | --- |
| GitHub URL | https://github.com/three-types/three-ts-types |
| Owner | three-types |
| Branch inspected | `master` (accessed 2027-01-01) |
| Availability | Active, not archived |
| License | See in-repo licence/package metadata (GitHub API reports no SPDX identifier — do not assume MIT) |
| Primary languages | TypeScript |
| Category | Animation and 3D engineering |
| Related skills | [`threejs-webgl`](../../skills/threejs-webgl/SKILL.md), [`frontend-engineering`](../../skills/frontend-engineering/SKILL.md) |

## Main purpose

three-ts-types publishes up-to-date TypeScript declarations for Three.js (`@types/three` lineage), generated/tracked against the many Three example modules (jsm addons) whose types are not shipped in the three package itself.

## Verified observations

### Technology stack and structure

- pnpm workspace; `types/` (generated declaration output mirroring three modules), `examples-testing/`, `jsdoc-testing/`, `tsl-testing/`, `three.js/` (submodule pin of three via `.gitmodules`), `update-three.sh`, `swizzle-generator.js`, `attw.json` (are-the-types-wrong checks).

### Architecture

- **Mirror-tree types:** `types/` mirrors three's module tree (`core`, `objects`, `examples/jsm/...`) so `import ... from 'three'` and addon imports resolve with full typings, including WebGPU/TSL nodes (`tsl-testing/`).
- **Generation pipeline:** `update-three.sh` bumps the pinned three submodule; generators (`swizzle-generator.js` for TSL swizzles) emit declarations; `notNeededPackages.json` tracks modules graduated to bundled types.
- **Type-test fixtures:** `examples-testing/` compiles real three examples against the types; `jsdoc-testing/` validates JSDoc-derived signatures; `attw.json` runs are-the-types-wrong to catch `types`/`exports` packaging bugs.

### Implementation techniques and performance strategies

- Type-level only: zero runtime cost; benefit is compile-time API validation across a fast-moving API (three deprecates/renames frequently).
- Keeping types in lockstep via submodule pins avoids stale-definition drift that plagues hand-maintained types.

### Security considerations

- No runtime surface; risk is supply-chain only — pin versions, prefer the official `@types/three` channel, and review generated diffs on upgrade.

### Testing methodology

Compile-tests of examples + JSDoc fixtures + attw packaging checks (verified directories above); CI runs type tests on each three bump.

## Design patterns discovered

- **Submodule-pinned upstream tracking:** types cannot drift silently from the pinned library version.
- **Packaging correctness tests:** `attw` guards `exports`/types conditions.

## Limitations and trade-offs

- Types lag bleeding-edge three APIs between releases; experimental TSL/WebGPU nodes are the least stable surface.
- Huge declaration surface slows TS `typecheck` on large 3D codebases — scope `types`/`skipLibCheck` judiciously.

## Lessons learned

1. Pin the typed library version with a submodule/lockstep process; never hand-edit generated declarations.
2. Compile representative real-world examples as type tests — signature-level correctness beats snapshot assertions for API typings.
3. Run are-the-types-wrong in CI for any package publishing types.

## Practical applications

Any TypeScript Three.js/R3F project needing addon (`three/examples/jsm/*`, `three/addons/*`) typings.

## Recommendations (our guidance, not upstream claims)

- Install the matching `@types/three` major/minor with your three version; CI-typecheck the examples you actually use.

## Important source links

- [README](https://github.com/three-types/three-ts-types/blob/master/README.md)
- [package.json](https://github.com/three-types/three-ts-types/blob/master/package.json)
- [types](https://github.com/three-types/three-ts-types/tree/master/types)
- [update-three.sh](https://github.com/three-types/three-ts-types/blob/master/update-three.sh)
- [attw.json](https://github.com/three-types/three-ts-types/blob/master/attw.json)
