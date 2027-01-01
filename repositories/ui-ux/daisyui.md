# Repository Analysis: saadeghi/daisyui

| Field | Value |
| --- | --- |
| GitHub URL | https://github.com/saadeghi/daisyui |
| Owner | saadeghi |
| Branch inspected | `master` (accessed 2027-01-01) |
| Availability | Active, not archived |
| License | MIT |
| Primary languages | CSS, Tailwind CSS |
| Category | UI/UX and component engineering |
| Related skills | [`design-systems`](../../skills/design-systems/SKILL.md), [`ui-ux-design`](../../skills/ui-ux-design/SKILL.md), [`frontend-engineering`](../../skills/frontend-engineering/SKILL.md) |

## Main purpose

daisyUI is a Tailwind CSS plugin/component library (v5) that adds semantic, named component classes and themes on top of Tailwind utilities, so developers write `<button class="btn btn-primary">` instead of long utility strings.

## Verified observations

### Technology stack and structure

- Tailwind CSS plugin distributed via npm (`packages/daisyui`); docs/playground/bundle tooling under `packages/{docs,playground,bundle,blueprint}`. Source organised as `packages/daisyui/src/{base,components,themes,utilities}`.
- Pure CSS layer: no React dependency — works with any framework emitting Tailwind classes.

### Architecture

- **Three-layer CSS architecture (verified in `src/`):** `base/` (resets/preflight extensions), `components/` (`.btn`, `.card`, `.modal`, `.drawer`, etc. defined with Tailwind v4 conventions and CSS variables), `utilities/` (extra helpers), `themes/` (theme definitions as CSS custom properties under `[data-theme=...]` selectors).
- **Theme system:** themes are CSS-variable bundles toggled by a `data-theme` attribute on `<html>`; semantic variables (`--color-primary`, `--color-base-100`, `--radius-box`) decouple components from raw palette values.
- **Docs-as-playground:** `packages/docs/src/{routes,lib,components}` is the docs app; `packages/playground` hosts the interactive demonstrator.

### Implementation techniques and performance strategies

- Class-based composition keeps markup terse; component CSS is generated only for used classes through Tailwind's scanning (like core Tailwind).
- CSS-first theming (variables + `data-theme`) avoids runtime JS theming cost and enables instant theme switching.
- Accessibility is largely delegated to native elements/semantics plus component-level `focus-visible` styles; daisyUI does not ship JS behaviour for modals/menus beyond CSS patterns.

### Security considerations

- Because components are CSS-only, anything rendered from user input still needs escaping/sanitisation by the host framework — daisyUI classes themselves do not sanitise.
- Theme attributes on `<html>` must not be settable from untrusted input without validation.

### Testing methodology

Snapshot/CSS output checks in the bundle build and docs-site visual review. No colocated `*.test.*` unit suite for components comparable to Radix/Mantine was found in `packages/daisyui/src` (verified absence — documented here, not hidden).

## Design patterns discovered

- **Semantic class layer:** name components once, style centrally via variables.
- **Attribute-driven theming:** `data-theme` switching with zero JS.
- **Plugin distribution:** ship as a Tailwind plugin so the compiler tree-shakes unused CSS.

## Limitations and trade-offs

- CSS-only components cannot provide focus trapping, ARIA menus, or animated presence — pair with Radix/headless primitives for complex widgets.
- Opinionated look: heavy customisation means overriding CSS variables rather than restyling from scratch.
- Class-name API (`.btn`) can conflict with other libraries' globals if not scoped.

## Lessons learned

1. A CSS-variable theme layer under named classes gives small teams a full component vocabulary with almost no build complexity.
2. Decoupling components from palette values via semantic variables (`primary`, `base-100`) makes dark/light and brand themes one attribute change.
3. Ship design systems as CSS plugins when behaviour is native/CSS-only; reserve JS libraries for behaviour-heavy primitives.

## Practical applications

Marketing sites, internal tools, and MVPs needing polished components fast in any framework (React/Vue/Svelte/templating).

## Recommendations (our guidance, not upstream claims)

- Prefer daisyUI for presentational components; compose Radix primitives underneath when you need accessible JS behaviour.
- Define themes only via semantic variables; never reference raw colour utilities inside component overrides.

## Important source links

- [README](https://github.com/saadeghi/daisyui/blob/master/README.md)
- [packages/daisyui/src/components](https://github.com/saadeghi/daisyui/tree/master/packages/daisyui/src/components)
- [packages/daisyui/src/themes](https://github.com/saadeghi/daisyui/tree/master/packages/daisyui/src/themes)
- [packages/daisyui/src/base](https://github.com/saadeghi/daisyui/tree/master/packages/daisyui/src/base)
- [packages/AGENTS.md](https://github.com/saadeghi/daisyui/blob/master/packages/AGENTS.md)
