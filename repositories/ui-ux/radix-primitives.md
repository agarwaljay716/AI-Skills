# Repository Analysis: radix-ui/primitives

| Field | Value |
| --- | --- |
| GitHub URL | https://github.com/radix-ui/primitives |
| Owner | WorkOS / Radix |
| Branch inspected | `main` (accessed 2027-01-01) |
| Availability | Active, not archived |
| License | MIT |
| Primary languages | TypeScript, React |
| Category | UI/UX and component engineering |
| Related skills | [`design-systems`](../../skills/design-systems/SKILL.md), [`ui-ux-design`](../../skills/ui-ux-design/SKILL.md), [`cybersecurity`](../../skills/cybersecurity/SKILL.md) |

## Main purpose

Radix Primitives is a low-level, unstyled component library providing accessible behaviour (keyboard, focus, ARIA) for design systems, without imposing visual styles. The stated philosophy (`philosophy.md`) is: Accessible, Functional, Interoperable, Composable, Customizable.

## Verified observations

### Technology stack and structure

- pnpm monorepo (`pnpm-workspace.yaml`); TypeScript-only authoring (`AGENTS.md`); Vitest unit tests, Playwright e2e (`e2e/`, `playwright.config.ts`), Storybook (`apps/`), Changesets for releases, oxlint/oxfmt tooling (root `package.json`).
- 63 packages under `packages/react/`: `accordion`, `alert-dialog`, `dialog`, `dropdown-menu`, `select`, `slider`, `tooltip`, `toast`, `presence`, `primitive`, `slot`, `popper`, `focus-scope`, `dismissable-layer`, `roving-focus`, `use-controllable-state`, etc., plus `packages/core`. Each package follows `src/{package-id}.tsx` + `src/index.ts` + `package.json` + `README.md` + `tsconfig.json` (per `AGENTS.md`).

### Architecture

- **Composability model:** `packages/react/primitive/src/primitive.tsx` renders a single DOM element and forwards refs/props; the `slot` package (`Slot`) merges props onto a child element instead of adding a wrapper — the 1-to-1 component-to-DOM strategy in `philosophy.md`.
- **Presence:** `packages/react/presence/src/presence.tsx` + `use-state-machine.tsx` keep exiting elements mounted until CSS animations/transitions finish, exposing `data-state` (`open`/`closed`) for styling.
- **Focus & dismissal infrastructure:** `focus-scope` traps focus, `focus-guards` adds sentinel guards, `dismissable-layer` handles Escape/outside-press, `roving-focus` manages toolbar/menu keyboard navigation, `popper` handles collision-aware positioning, `portal` renders outside the DOM hierarchy.
- **Controlled/uncontrolled state:** `packages/react/use-controllable-state` implements `value`/`defaultValue` + `onValueChange`; states are finite enumerated strings exposed via `data-state`, not booleans (per `philosophy.md`).
- **Dialog as composite:** `packages/react/dialog/src/dialog.tsx` composes Portal + Overlay + Content + focus trapping + scroll locking + `aria-modal` semantics.

### Implementation techniques and performance strategies

- Zero presentational styles by default: consumers style via `data-state`/`data-*` attributes with any CSS approach, avoiding CSS-in-JS lock-in.
- Higher-order utilities (`compose-refs`, `use-callback-ref`, `use-escape-keydown`, `use-rect`, `use-size`, `collection`) are small reusable hooks shared across composites.
- SSR-safe hydration handling (`use-is-hydrated`; `dev:ssr` script for SSR-testing app).

### Security considerations

- Accessibility is the adjacent surface: correct `aria-*`, focus trapping and Escape handling prevent keyboard/screen-reader lock-out; consumers must still label inputs and avoid `aria-hidden` on focusable descendants.
- Portals render into a chosen container — ensure it is trusted application DOM, never user-supplied HTML.

### Testing methodology

Vitest (`*.test.tsx` colocated per package, e.g. `dialog.test.tsx`), Playwright e2e with `@axe-core/playwright` automated accessibility checks, Storybook visual review, and `pnpm types:check` per package.

## Design patterns discovered

- **Headless primitives:** behaviour without styles; composition over configuration.
- **Slot/prop-merging:** style the child element directly instead of wrappers.
- **Finite-state disclosure:** expose state as `data-state` strings for CSS-driven animation and testing.
- **Uncontrolled-by-default, controlled-when-needed:** `useControllableState` pattern.

## Limitations and trade-offs

- No visual design included — teams must build/adopt a theme layer (e.g. shadcn/ui recipes) on top.
- Composites (Select, menus) have larger APIs; misuse can break keyboard/screen-reader flows.
- Animation exit handling depends on consumer CSS defining transitions.

## Lessons learned

1. Design the behaviour layer once (Radix), then own presentation — this separation is why shadcn/ui can copy-style Radix-based components.
2. Model component state as enumerated strings (`open | closed | indeterminate`) and publish them via `data-*` attributes; styling and tests then share one vocabulary.
3. Provide a `Slot`/`asChild` escape hatch in your own primitives so consumers can avoid wrapper-div soup.

## Practical applications

Building accessible design systems, modal/menu/tooltip infrastructure, and copy-first component libraries (shadcn/ui and Tailwind registries build directly on these primitives).

## Recommendations (our guidance, not upstream claims)

- Adopt Radix for any interactive primitive you would otherwise hand-roll; hand-rolled focus traps are a recurring accessibility bug source.
- Test with keyboard only and a screen reader; run axe in CI (as Radix does with Playwright).

## Important source links

- [README](https://github.com/radix-ui/primitives/blob/main/README.md)
- [philosophy.md](https://github.com/radix-ui/primitives/blob/main/philosophy.md)
- [AGENTS.md](https://github.com/radix-ui/primitives/blob/main/AGENTS.md)
- [primitive.tsx](https://github.com/radix-ui/primitives/blob/main/packages/react/primitive/src/primitive.tsx)
- [dialog.tsx](https://github.com/radix-ui/primitives/blob/main/packages/react/dialog/src/dialog.tsx)
- [presence.tsx](https://github.com/radix-ui/primitives/blob/main/packages/react/presence/src/presence.tsx)
- [use-controllable-state.tsx](https://github.com/radix-ui/primitives/blob/main/packages/react/use-controllable-state/src/use-controllable-state.tsx)
