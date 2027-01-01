# Repository Analysis: tremorlabs/tremor

| Field | Value |
| --- | --- |
| GitHub URL | https://github.com/tremorlabs/tremor |
| Owner | Tremor Labs |
| Branch inspected | `main` (accessed 2027-01-01) |
| Availability | Active, not archived |
| License | Apache-2.0 |
| Primary languages | TypeScript, React, Tailwind CSS |
| Category | UI/UX and component engineering |
| Related skills | [`ui-ux-design`](../../skills/ui-ux-design/SKILL.md), [`design-systems`](../../skills/design-systems/SKILL.md), [`frontend-engineering`](../../skills/frontend-engineering/SKILL.md) |

## Main purpose

Tremor (Tremor Raw) is a copy-and-paste React component library for charts and dashboards: 35+ customizable, accessible components built on Tailwind CSS and Radix UI, distributed as source (registry) rather than a locked npm runtime (per README).

## Verified observations

### Technology stack and structure

- Vite + React + TypeScript (`vite.config.ts`, `tsconfig.json`); Tailwind CSS + Radix UI foundations; `src/{components,hooks,utils}`.
- Playwright config (`playwright.config.ts`), Storybook (`.storybook/`), Vitest config (`vitest.config.ts`), pnpm lockfile.

### Architecture

- **Source-first distribution:** components live in `src/components/` (charts, cards, trackers, sparklines, bar lists, etc.) and are consumed by copying into the user's project (Tremor Raw model); `scripts/` holds registry/docs build helpers.
- **Dashboard composition:** presentational primitives (`Card`, `Metric`, `Badge`) wrap chart components (`AreaChart`, `BarChart`, `DonutChart`, `LineChart`, `SparkAreaChart`) built on an SVG chart engine with Tailwind-styled tooltips/legends.
- **Hooks/utils layer:** `src/hooks/` provides data-interaction hooks (e.g. resize observation) shared by chart components; `src/utils/` holds formatting/helpers (number/date formatting, class merging, colour precedence).

### Implementation techniques and performance strategies

- Charts are responsive SVG: container-size measurement via ResizeObserver-style hooks avoids fixed pixel assumptions.
- Tailwind classes + `data-*` states keep styling consistent with the host app's theme; `src/globals.css` holds library-level CSS imported by consumers.
- Number formatting utilities centralise locale/currency formatting instead of ad-hoc `toFixed` calls.

### Security considerations

- Dashboards display internal metrics: ensure chart data endpoints enforce authZ server-side; client components must never receive secrets/API keys.
- Tooltip/legend rendering of user-controlled labels must be text-escaped by React (default) — avoid `dangerouslySetInnerHTML` for custom tooltips.

### Testing methodology

Vitest (`vitest.config.ts`) for unit tests, Playwright (`playwright.config.ts`) for browser tests, Storybook stories as executable documentation.

## Design patterns discovered

- **Copy-first chart kit:** own the chart code, restyle freely (same distribution philosophy as shadcn/ui, specialised to data-viz).
- **Composable dashboard primitives:** Metric/Card/Badge building blocks assemble dashboards declaratively.
- **Wrapper-over-chart-engine:** thin Tailwind/Radix-styled layer over a proven SVG chart engine instead of reimplementing rendering.

## Limitations and trade-offs

- Copy-first means updates/security fixes are manual — pin a version and diff upgrades.
- Chart wrappers inherit the underlying chart library's bundle constraints; heavy dashboards still need code-splitting.
- Accessibility of SVG charts is partial: rely on data tables/`aria-label` summaries for screen readers.

## Lessons learned

1. Specialise the distribution model per domain: a dashboard kit succeeds by owning charts, not generic components.
2. Wrap a battle-tested chart engine with design-system primitives instead of writing SVG charting from scratch.
3. Provide textual data equivalents for every chart; visuals alone exclude users.

## Practical applications

Analytics dashboards, KPI/metric pages, admin panels, finance/ops UIs.

## Recommendations (our guidance, not upstream claims)

- Copy Tremor components into your repo (don't fork the whole library); adapt tokens to your theme first, then charts.
- Always pair charts with an accessible data table or summary for screen readers.

## Important source links

- [README](https://github.com/tremorlabs/tremor/blob/main/README.md)
- [src/components](https://github.com/tremorlabs/tremor/tree/main/src/components)
- [src/hooks](https://github.com/tremorlabs/tremor/tree/main/src/hooks)
- [src/utils](https://github.com/tremorlabs/tremor/tree/main/src/utils)
