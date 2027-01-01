# Repository Analysis: mantinedev/mantine

| Field | Value |
| --- | --- |
| GitHub URL | https://github.com/mantinedev/mantine |
| Owner | Mantine |
| Branch inspected | `master` (accessed 2027-01-01) |
| Availability | Active, not archived |
| License | MIT |
| Primary languages | TypeScript, React |
| Category | UI/UX and component engineering |
| Related skills | [`design-systems`](../../skills/design-systems/SKILL.md), [`ui-ux-design`](../../skills/ui-ux-design/SKILL.md), [`frontend-engineering`](../../skills/frontend-engineering/SKILL.md) |

## Main purpose

Mantine is a comprehensive React component library (100+ components) with CSS Modules/vanilla-extract styling, a theme object, hooks collection, forms, dates, charts, modals/notifications systems, and its own MCP server.

## Verified observations

### Technology stack and structure

- Yarn monorepo (`yarn.lock`); `packages/@mantine/` contains `core`, `hooks`, `form`, `dates`, `charts`, `modals`, `notifications`, `spotlight`, `tiptap`, `dropzone`, `carousel`, `code-highlight`, `emotion`, `vanilla-extract`, `mcp-server`, `store`, etc. Jest configs at root (`jest.config.ts`, `jest.react.ts`), Vite config (`vite.config.mts`), PostCSS (`postcss.config.cjs`).
- `packages/@mantine/core/src/components/` holds ~100 component folders (`Button`, `Select`, `Combobox`, `AppShell`, ...); `packages/@mantine/core/src/` also contains `theme`, `styles`, `utils`.

### Architecture

- **Theme-driven styling:** `packages/@mantine/core/src/theme/` defines `MantineTheme` (colours, spacing, breakpoints, shadows, radius) consumed via CSS variables generated from the theme object; components read variables, enabling runtime theme switching (Emotion and vanilla-extract variants also shipped: `@mantine/emotion`, `@mantine/vanilla-extract`).
- **Provider architecture:** `MantineProvider` injects theme + colour-scheme context; overlay systems (`modals`, `notifications`) use a central manager/store (`@mantine/store`) callable imperatively outside the React tree.
- **Form system:** `@mantine/form` (`useForm`) provides field-level validation schemas, touched/error state, and list management independent of inputs.
- **Hooks library:** `@mantine/hooks` (`useDisclosure`, `useHotkeys`, `useLocalStorage`, `useMediaQuery`, `useScrollIntoView`, ...) is published standalone and widely reused.

### Implementation techniques and performance strategies

- Component props accept `styles`/`classNames`/`styleProps` (margin/padding props) for per-instance overrides without global CSS edits.
- CSS-variable theme generation keeps runtime style cost low and supports CSP-friendly static CSS extraction.
- Tree-shakeable ESM per-component entry points keep bundles proportional to usage.

### Security considerations

- Consumers must still sanitise rich text (`@mantine/tiptap` renders HTML — use a sanitiser) and validate form data server-side; `useForm` validation is UX, not a security boundary.

### Testing methodology

Jest (`jest.config.ts`, `jest.react.ts`, `jest.timezone-environment.ts` for date tests), `@mantine-tests` package with shared render/assert helpers, Storybook (`.storybook/`).

## Design patterns discovered

- **Theme object → CSS variables:** one typed source of truth generates static CSS.
- **Imperative overlay manager:** `modals.open()` / `notifications.show()` via a store, callable from anywhere.
- **Polymorphic components:** `component` prop + polymorphic factory pattern renders different elements with the same API.
- **Style-props API:** spacing props normalised across components.

## Limitations and trade-offs

- Large surface area: bundle discipline (subpath imports, tree-shaking) matters.
- Two styling engines (CSS Modules default, Emotion/vanilla-extract optional) increase spike cost; pick one.
- Opinionated enterprise look may fight bespoke brand systems.

## Lessons learned

1. Generate CSS variables from a single typed theme object — theming, SSR, and docs all read the same source.
2. An imperative manager for modals/notifications decouples business logic from component-tree plumbing.
3. Ship hooks as a separate lightweight package; they become reusable even by non-Mantine apps.

## Practical applications

Full-featured internal tools, SaaS dashboards, and app shells needing forms, dates, tables, charts, and notifications out of the box.

## Recommendations (our guidance, not upstream claims)

- Import from subpaths and verify bundle impact; adopt CSS Modules (default) unless you have a reason for Emotion/vanilla-extract.
- Use `@mantine/form` schemas for UX validation but re-validate on the server.

## Important source links

- [README](https://github.com/mantinedev/mantine/blob/master/README.md)
- [CONTRIBUTING.md](https://github.com/mantinedev/mantine/blob/master/CONTRIBUTING.md)
- [SECURITY.md](https://github.com/mantinedev/mantine/blob/master/SECURITY.md)
- [packages/@mantine/core/src/components](https://github.com/mantinedev/mantine/tree/master/packages/@mantine/core/src/components)
- [packages/@mantine/core/src/theme](https://github.com/mantinedev/mantine/tree/master/packages/@mantine/core/src/theme)
- [packages/@mantine/form](https://github.com/mantinedev/mantine/tree/master/packages/@mantine/form)
- [packages/@mantine/hooks](https://github.com/mantinedev/mantine/tree/master/packages/@mantine/hooks)
- [packages/@mantine/mcp-server](https://github.com/mantinedev/mantine/tree/master/packages/@mantine/mcp-server)
