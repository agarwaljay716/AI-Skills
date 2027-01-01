# Skill: react-development

## Skill description

Write correct, performant React by respecting its execution model: pure render functions, hooks rules, concurrent lanes/transitions, Suspense, server components, and the React Compiler — with state colocated and effects synchronised to external systems only.

## When to activate

- Writing/debugging any React component, hook, or data flow.
- Render loops, stale closures, hydration mismatches, tearing.
- Adopting React Compiler, transitions, Suspense, or RSC boundaries.

## Core concepts

- **Render must be pure:** no mutation of external state/props during render; side effects belong in event handlers or `useEffect` synchronising with external systems.
- **Hooks contract:** top-level, unconditional calls; custom hooks encapsulate reusable stateful logic — never conditional hooks.
- **Lanes & transitions:** urgent updates (typing, clicks) sync; non-urgent (filtering lists, tab switches) wrap in `startTransition`/`useTransition` so input stays responsive (React's lane model, verified in `ReactFiberLane.js`, `TotalLanes = 31`).
- **Server vs client components:** RSC render on server, ship no JS; client components hydrate. Data fetching server-side by default; pass serialisable props across the boundary.

## Technical explanations

### Effects decision rule

Use `useEffect` only to synchronise with something external (subscription, DOM API, non-React widget). If a value can be computed during render, compute it — derived state in effects causes cascades and bugs.

```tsx
// ❌ derived state in effect
const [full, setFull] = useState('');
useEffect(() => { setFull(first + ' ' + last); }, [first, last]);

// ✅ compute during render
const full = first + ' ' + last;
```

### Suspense + transitions

```tsx
function SearchResults({ query }: { query: string }) {
  const [isPending, startTransition] = useTransition();
  const results = use(SuspenseSearch(query)); // throws promise until resolved
  return <ul aria-busy={isPending}>{results.map(r => <li key={r.id}>{r.name}</li>)}</ul>;
}
```
Keep previous UI visible with transitions instead of flashing fallbacks on every keystroke.

## Architecture patterns

- **Colocate state, lift deliberately:** state lives with its only consumer; context stores only low-frequency values (theme, auth) to avoid re-render cascades.
- **External stores via `useSyncExternalStore`:** Zustand-shaped stores (`getState/setState/subscribe`) with selector subscriptions (see Zustand analysis).
- **Composition over props drilling:** children slots and compound components instead of boolean-prop jungles.

## Practical implementation techniques

- Controlled vs uncontrolled: uncontrolled + refs for raw form perf; controlled when validation/preview is reactive.
- Lists: stable keys from data ids — never array index for reorderable/filterable lists.
- Memoisation: React Compiler first; hand `useMemo`/`useCallback` only for measured hot paths (expensive children, referentially-sensitive effects).

## Best practices

- Event handlers own impure work (fetch-on-click, analytics); effects own sync.
- Error boundaries per feature subtree; Suspense per data boundary.
- Server Components for fetching; client components only where interactivity lives.
- Type props/hooks return types; strict TS catches dispatcher/hook misuse early.

## Common mistakes

- Mutating props/state arrays in place (breaks React change detection).
- Missing effect deps due to stale closures — or over-adding deps masking design issues.
- `useEffect` for data fetching (waterfalls, double-invoke in StrictMode dev).
- Context with rapidly changing values re-rendering the whole tree.
- Index keys on sortable lists; inline object identities feeding `useEffect` loops.

## Performance considerations

- Profile with React DevTools Profiler before memoising; Compiler removes most manual memo needs.
- Virtualise long lists; code-split routes/heavy widgets (`React.lazy`).
- Keep context values stable (`useMemo`) or split contexts by change frequency.

## Security considerations

- JSX escapes text; `dangerouslySetInnerHTML` requires sanitisation (DOMPurify) + CSP.
- Server Actions/forms validate server-side (they are public endpoints); never trust client component props for authZ.
- Taint/secret values must never cross into client components (React taint tracking exists for RSC).

## Testing guidance

- Testing Library: query by role/label/text; drive via user events (`user-event`), assert UI outcomes.
- Test hooks with `renderHook`; test Suspense with fake timers/deferred promises.
- E2E critical paths in Playwright against production build; axe checks in CI.

## Relevant GitHub references

- React: https://github.com/facebook/react — [analysis](../../repositories/frontend/react.md)
- React Router: https://github.com/remix-run/react-router — [analysis](../../repositories/frontend/react-router.md)
- Zustand: https://github.com/pmndrs/zustand — [analysis](../../repositories/animation-3d/zustand.md)
- Radix Primitives: https://github.com/radix-ui/primitives — [analysis](../../repositories/ui-ux/radix-primitives.md)

## Further learning resources

- [`code-examples/react/`](../../code-examples/README.md), official React docs (react.dev), `eslint-plugin-react-hooks` rules.
