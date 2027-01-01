# Repository Analysis: vuejs/core

| Field | Value |
| --- | --- |
| GitHub URL | https://github.com/vuejs/core |
| Owner | Vue.js team (Evan You) |
| Branch inspected | `main` (version `3.5.49` in root `package.json`, accessed 2027-01-01) |
| Availability | Active, not archived |
| License | MIT |
| Primary languages | TypeScript, JavaScript |
| Category | Frontend engineering |
| Related skills | [`frontend-engineering`](../../skills/frontend-engineering/SKILL.md), [`performance-optimization`](../../skills/performance-optimization/SKILL.md), [`design-systems`](../../skills/design-systems/SKILL.md) |

## Main purpose

Vue 3 core implements the reactivity system, template compiler, virtual DOM runtime, composition API, server renderer, and compatibility layer for Vue 2 migration.

## Verified observations

### Technology stack and structure

- pnpm workspaces (`pnpm-workspace.yaml`, `pnpm@12.29.0`), Rollup builds (`rollup.config.js`, `rollup.dts.config.js`), Vitest tests (`vitest.config.ts`), TypeScript checking (`tsc --incremental --noEmit`) and ESLint/Prettier.
- 13 packages under `packages/`: `reactivity`, `runtime-core`, `runtime-dom`, `compiler-core`, `compiler-dom`, `compiler-sfc`, `compiler-ssr`, `server-renderer`, `shared`, `vue`, `vue-compat`, `runtime-test`, plus `global.d.ts`.

### Architecture

- **Compiler/runtime split:** `compiler-core/src/{parser.ts,tokenizer.ts,ast.ts,transform.ts,codegen.ts,compile.ts}` parses templates into an AST and generates render code; `compiler-sfc` handles single-file components; `compiler-ssr` generates server-optimized render functions; `runtime-core/src/renderer.ts` executes VNode diffs.
- **Reactivity graph (Vue 3.5+):** `packages/reactivity/src/dep.ts` defines `globalVersion`, a `Link` class (with `version`, `nextDep`, `prevDep`, `nextSub`, `prevSub`, `prevActiveLink`), and `Dep` with doubly-linked subscriber lists. `effect.ts` defines `activeSub`, `startBatch`, `endBatch`, `shouldTrack`, and `EffectFlags`. `baseHandlers.ts`, `collectionHandlers.ts`, `arrayInstrumentations.ts`, `ref.ts`, `computed.ts`, and `watch.ts` build on this core. The versioned link design gives computed properties a fast path when nothing changed and prunes stale dependency links after each effect run.
- **Scheduler:** `packages/runtime-core/src/scheduler.ts` uses `SchedulerJobFlags` (`QUEUED`, `PRE`, `ALLOW_RECURSE`, `DISPOSED`, `REQUEUE_ON_SUSPENSE_DISCARD`, `FLUSH_ON_SUSPENSE_RESOLVE`) with a queued job array and `pendingPostFlushCbs`; batching coalesces multiple reactive writes into one component update and supports pre/post flush ordering and recursion guards.
- **Component model:** `component.ts`, `componentProps.ts`, `componentSlots.ts`, `componentEmits.ts`, `apiSetupHelpers.ts`, `apiLifecycle.ts`, `apiInject.ts`, `h.ts`, `vnode.ts`, `hydration.ts`, and `hydrationStrategies.ts`.
- **Error/dev tooling:** `errorHandling.ts`, `warning.ts`, `devtools.ts`, `profiling.ts`, and `hmr.ts`.

### Implementation techniques and performance strategies

- Fine-grained dependency tracking: component render effects subscribe only to the reactive properties actually read, avoiding whole-tree invalidation.
- Batched scheduling deduplicates jobs by component instance and flags, preventing duplicate renders from multiple synchronous mutations.
- Compile-time static hoisting and patch flags in generated render functions skip unchanged subtrees during patching.
- `globalVersion` + per-link version checks allow computed values to avoid recomputation when upstream dependencies did not change.
- Tree-shakeable function-based API (`packages/vue/src`) exposes only used runtime helpers.

### Security considerations

- `compiler-core/src/validateExpression.ts` constrains template expressions.
- `compiler-dom` and `runtime-dom` escape interpolated text by default; `v-html` bypasses escaping and must be used only with sanitized content.
- `SECURITY.md` documents the vulnerability reporting process; no authentication or networking layer exists in core (that belongs to frameworks such as Nuxt).

### Testing methodology

- Vitest unit tests across packages, `runtime-test` for renderer-agnostic tests, type checks via `tsc`, and size budgets via `scripts/usage-size.js` and `size-*` npm scripts.

## Design patterns discovered

- **Pull-based fine-grained reactivity:** `Dep`/`Link`/`Subscriber` graph with explicit dependency cleanup.
- **Compiler-assisted runtime:** compile-time patch flags and static hoisting reduce VDOM diff work.
- **Batched job scheduler with typed flags:** ordering, disposal, recursion limits, and suspense-aware post-flush callbacks.
- **Layered packages:** `reactivity` has no DOM dependency; `runtime-core` is renderer-agnostic; `runtime-dom` binds browser APIs.

## Limitations and trade-offs

- VDOM diffing still allocates VNodes; compile-time optimizations reduce but do not eliminate this overhead compared with compiler-only signals approaches.
- Template compilation is required for the full ergonomics; hand-written render functions bypass template optimizations.
- Fine-grained reactivity requires avoiding destructuring of reactive objects without `toRefs`, and understanding `ref` unwrapping rules.

## Lessons learned

1. A versioned doubly-linked dependency graph makes reactivity both precise and cheap to validate.
2. Batching component updates is essential for correctness and performance when multiple state changes occur in one tick.
3. Compiler and runtime should be designed together: patch flags let the runtime skip work the compiler can prove unnecessary.
4. Keeping `reactivity` and `runtime-core` DOM-free yields clean testability and alternative renderers.

## Practical applications

- Interactive SPAs, progressive enhancement of server-rendered HTML, and design-system component libraries.
- Applications where a gentle learning curve plus fine-grained reactive updates matter.

## Recommendations (our guidance, not upstream claims)

- Prefer `<script setup>` with `ref`/`computed` and let the compiler optimize templates.
- Use `shallowRef` for large immutable collections that are replaced wholesale rather than mutated in place.
- Keep side effects in `watchEffect`/`watch` or lifecycle hooks, never inside computed getters.

## Important source links

- [README](https://github.com/vuejs/core/blob/main/README.md)
- [reactivity/src/dep.ts](https://github.com/vuejs/core/blob/main/packages/reactivity/src/dep.ts)
- [reactivity/src/effect.ts](https://github.com/vuejs/core/blob/main/packages/reactivity/src/effect.ts)
- [runtime-core/src/scheduler.ts](https://github.com/vuejs/core/blob/main/packages/runtime-core/src/scheduler.ts)
- [runtime-core/src/renderer.ts](https://github.com/vuejs/core/blob/main/packages/runtime-core/src/renderer.ts)
- [compiler-core/src/parser.ts](https://github.com/vuejs/core/blob/main/packages/compiler-core/src/parser.ts)
- [compiler-core/src/validateExpression.ts](https://github.com/vuejs/core/blob/main/packages/compiler-core/src/validateExpression.ts)
- [compiler-sfc/](https://github.com/vuejs/core/tree/main/packages/compiler-sfc)
