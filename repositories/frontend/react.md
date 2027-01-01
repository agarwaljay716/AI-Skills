# Repository Analysis: facebook/react

| Field | Value |
| --- | --- |
| GitHub URL | https://github.com/facebook/react |
| Owner | Meta Platforms, Inc. (README badges also reference the `react/react` rename) |
| Branch inspected | `main` (accessed 2027-01-01) |
| Availability | Active, not archived |
| License | MIT |
| Primary languages | JavaScript (Flow), TypeScript, Rust (compiler) |
| Category | Frontend engineering |
| Related skills | [`react-development`](../../skills/react-development/SKILL.md), [`frontend-engineering`](../../skills/frontend-engineering/SKILL.md), [`performance-optimization`](../../skills/performance-optimization/SKILL.md) |

## Main purpose

React is a declarative, component-based UI library. Its core provides a reconciler, hooks, server rendering, and a concurrent scheduling model; the repository also hosts the React Compiler, DevTools, and renderer packages for DOM, native, and server targets.

## Verified observations

### Technology stack and structure

- Yarn 1 workspaces (`package.json` → `"workspaces": ["packages/*"]`); Rollup-based release builds via `scripts/rollup/build-all-release-channels.js`.
- 40 packages under `packages/`, including `react`, `react-dom`, `react-reconciler`, `scheduler`, `react-server`, `react-server-dom-webpack`, `react-server-dom-turbopack`, `react-devtools-shared`, and `eslint-plugin-react-hooks`.
- A Rust workspace under `compiler/` (`compiler/Cargo.toml`, edition 2024, rust-version 1.85) with crates `react_compiler_ast`, `react_compiler_hir`, `react_compiler_ssa`, `react_compiler_inference`, `react_compiler_reactive_scopes`, `react_compiler_optimization`, `react_compiler_validation`, `react_compiler_typeinference`, and `react_compiler_lowering`.
- Flow is used for core runtime type annotations; `compiler/packages/babel-plugin-react-compiler` provides the Babel entry point.
- Tests use Jest (`packages/jest-react`, `packages/internal-test-utils`) plus compiler fixtures and Flow checks.

### Architecture

- **Fiber reconciliation:** `packages/react-reconciler/src/ReactFiberBeginWork.js` (4,321 lines) and `ReactFiberCompleteWork.js` implement the render phase; `ReactFiberCommitWork.js` and `ReactFiberCommitEffects.js` apply mutations and effects. `ReactFiberWorkLoop.js` (5,775 lines) orchestrates `scheduleUpdateOnFiber`, `renderRootConcurrent`, and commit scheduling.
- **Lane-based priority model:** `packages/react-reconciler/src/ReactFiberLane.js` defines `TotalLanes = 31` bitmask lanes — `SyncLane`, `InputContinuousLane`, `DefaultLane`, `GestureLane`, 16 `TransitionLane*` slots, `RetryLanes`, `SelectiveHydrationLane`, `IdleLane`, `OffscreenLane`, and `DeferredLane`. Bitmask math lets React batch, entangle, and interrupt work by priority.
- **Cooperative scheduling:** `packages/scheduler/src/forks/SchedulerPriorities.js` defines `ImmediatePriority` through `IdlePriority`; `packages/scheduler/src/SchedulerMinHeap.js` provides a min-heap task queue; `forks/Scheduler.js` yields to the browser with `MessageChannel` and priority-dependent timeouts.
- **Hooks dispatch:** `packages/react/src/ReactHooks.js` resolves a dispatcher from `ReactSharedInternals.H`; the real implementations (memoized state linked lists, effect flags, transition state) live in `packages/react-reconciler/src/ReactFiberHooks.js` (5,329 lines).
- **Host abstraction:** `ReactFiberConfig.js` and `react-dom-bindings/src/{client,events,server}` isolate DOM-specific operations, enabling alternative renderers.
- **Server components /Flight:** `packages/react-server`, `react-server-dom-webpack`, `react-server-dom-turbopack`, `react-server-dom-esm`, and `react-client` implement the RSC wire protocol and streaming client/server boundaries.
- **Compiler pipeline:** `compiler/README.md` describes automatic memoization and Rules-of-React validation; the Rust crate decomposition mirrors a compiler pipeline (AST → HIR → SSA → inference → optimization → reactive scopes → validation → lowering).

### Implementation techniques and performance strategies

- Interruptible concurrent rendering with lane-based starvation avoidance and render-phase yielding.
- Double buffering of the Fiber tree (`current` vs `workInProgress`) with flags for host insertions, updates, deletions, and passive/layout effects.
- Selective hydration and Suspense retry lanes to prioritize user interaction over background hydration.
- Compile-time auto-memoization via React Compiler reduces manual `useMemo`/`useCallback` churn.
- Build-time feature flags (`ReactFeatureFlags`) and release channels allow dead-code elimination of experimental features in production bundles.

### Security considerations

- `packages/react/src/ReactTaint.js` and `ReactTaintRegistry.js` implement taint tracking for Server Components so sensitive values are not accidentally passed to clients.
- `packages/react-dom-bindings/src/server` escapes server-rendered text; JSX does not auto-escape raw HTML passed via `dangerouslySetInnerHTML`.
- Server Function / Flight boundaries require framework-level action validation (see Next.js CSRF protection analysis).

### Testing methodology

- Unit and renderer tests through `packages/jest-react`, `packages/react-test-renderer`, `packages/react-suspense-test-utils`, and `scripts/jest/`.
- Compiler correctness via `compiler/packages/babel-plugin-react-compiler` fixtures plus Rust crate tests.
- CI workflows under `.github/workflows/` cover runtime builds/tests, compiler TypeScript checks, and linting.

## Design patterns discovered

- **Reconciler + host config (adapter/bridge):** a platform-agnostic core with pluggable host operations.
- **Priority bitmasks (lanes):** cheap set operations for scheduling and entanglement.
- **Dispatcher indirection:** the public `react` package stays tiny while renderer state supplies hook behavior.
- **Double-buffered work-in-progress tree:** safe interruption and rollback of renders.
- **Compiler-driven optimization:** shift memoization work from runtime to build time.

## Limitations and trade-offs

- Internal Fiber/lane APIs are not stable public contracts; application code should use documented hooks and components.
- Concurrent rendering requires pure, side-effect-free render functions; mutating external state during render produces subtle tearing bugs.
- The compiler requires code to follow the Rules of React and may bail out on dynamic patterns.
- Full control over scheduling is intentionally not exposed to application developers.

## Lessons learned

1. Prioritize user-visible updates with explicit urgency levels rather than FIFO queues.
2. Keep the public API surface minimal and move heavy implementation behind a dispatcher.
3. Separate render phase (pure, interruptible) from commit phase (synchronous DOM mutation) to keep UI responsive.
4. Use a compiler to enforce and optimize framework invariants rather than relying solely on developer discipline.

## Practical applications

- Designing custom renderers or embeddable UI hosts.
- Diagnosing render loops, tearing, hydration mismatches, and stale closures.
- Structuring large component trees with Suspense, transitions, and server boundaries.

## Recommendations (our guidance, not upstream claims)

- Prefer `startTransition` for non-urgent updates and keep input handling synchronous.
- Adopt React Compiler incrementally and treat compiler bailout diagnostics as code-quality signals.
- Keep state colocated; reach for external stores only when truly shared across distant subtrees.

## Important source links

- [README](https://github.com/facebook/react/blob/main/README.md)
- [ReactFiberWorkLoop.js](https://github.com/facebook/react/blob/main/packages/react-reconciler/src/ReactFiberWorkLoop.js)
- [ReactFiberBeginWork.js](https://github.com/facebook/react/blob/main/packages/react-reconciler/src/ReactFiberBeginWork.js)
- [ReactFiberHooks.js](https://github.com/facebook/react/blob/main/packages/react-reconciler/src/ReactFiberHooks.js)
- [ReactFiberLane.js](https://github.com/facebook/react/blob/main/packages/react-reconciler/src/ReactFiberLane.js)
- [SchedulerPriorities.js](https://github.com/facebook/react/blob/main/packages/scheduler/src/SchedulerPriorities.js)
- [SchedulerMinHeap.js](https://github.com/facebook/react/blob/main/packages/scheduler/src/SchedulerMinHeap.js)
- [ReactHooks.js](https://github.com/facebook/react/blob/main/packages/react/src/ReactHooks.js)
- [ReactTaint.js](https://github.com/facebook/react/blob/main/packages/react/src/ReactTaint.js)
- [React Compiler README](https://github.com/facebook/react/blob/main/compiler/README.md)
- [compiler/Cargo.toml](https://github.com/facebook/react/blob/main/compiler/Cargo.toml)
