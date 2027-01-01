# Component Architectures — React vs Vue vs Svelte, and Library Models

Distilled from verified analyses of React, Vue core, Svelte, Radix, shadcn/ui, Mantine, Ant Design, daisyUI, Tremor, HeroUI, and Tailwind CSS.

## Framework reactivity models

| | React | Vue 3 | Svelte |
| --- | --- | --- | --- |
| Model | Render function + virtual DOM diff; hooks | Proxy reactivity + virtual DOM; options/composition API | Compiler: components → imperative DOM updates; runes (v5) |
| State | `useState`/external stores; explicit | `ref/reactive` with automatic dependency tracking | Runes `$state/$derived/$effect`; compile-time signals |
| Scheduling | Lane-based concurrent priorities (31 lanes), interruptible render | Effect queue flushed pre-render | Batched microtask updates per signal graph |
| Footprint | Runtime + reconciler | Runtime | ~0 runtime (compiled) |
| Server rendering | RSC/SSR hydration | SSR + hydration | SSR + hydration |
| Sweet spot | Ecosystem, RSC, hiring | Approachable reactivity, SFC tooling | Small bundles, perf-critical content |

**Lesson:** the durable choice is rarely the reactivity model — it is ecosystem (component libraries, hiring, tooling) and rendering strategy fit (see [`rendering-strategies.md`](rendering-strategies.md)).

## Component-library distribution models

| Model | Examples | Pros | Cons |
| --- | --- | --- | --- |
| Headless primitives | Radix, React Aria (via HeroUI) | Accessibility solved once; theme freely | You own all styling |
| Copy-first registry | shadcn/ui, Tremor, Motion Primitives | Own the code; zero lock-in; codemod upgrades | Manual updates/security patches |
| Full npm library | Mantine, Ant Design, HeroUI | Batteries included; versioned; docs | Opinionated; bundle/audit surface |
| CSS plugin/classes | daisyUI (+ Tailwind) | Framework-agnostic; tiny; theme via variables | No JS behaviour (pair with primitives) |
| Utility compiler | Tailwind CSS v4 | Design tokens as CSS; on-demand generation | Class strings in markup; dynamic-class limits |

## Verified architectural evidence

- **Radix:** 1-to-1 component→DOM via `primitive`/`slot`; finite-state `data-state`; `presence` for exit animations; `useControllableState` everywhere. Philosophy: Accessible/Functional/Interoperable/Composable/Customizable.
- **shadcn/ui:** registry JSON manifest (`dependencies/files/cssVars`) + CLI transforms + codemods with trivia preservation + MCP server + fixture tests per framework. Components are Radix-based recipes as owned source.
- **Mantine:** theme object → CSS variables; imperative overlay managers; polymorphic components; separate hooks/form packages; MCP server.
- **Ant Design:** seed tokens derive full token set (`getDesignToken`); CSS-in-JS hashed by token; `ConfigProvider` context; style-only entry point.
- **daisyUI:** CSS layers (`base/components/themes/utilities`); `data-theme` semantic variables; no JS.
- **Tremor:** copy-first specialised for dashboards (charts) over Tailwind+Radix.
- **HeroUI (NextUI):** React Aria behaviour + Tailwind theming + `standard` token package; v3 redesign (renamed org).
- **Tailwind v4:** Rust oxide scanner extracts candidates → TS compiler (`design-system.ts`: Theme/Utilities/Variants) → incremental cached output with full-build fallback.

## Decision rules

1. **Need accessible complex widgets fast → headless primitives (Radix/React Aria) + your theme (copy-first recipes if you want owned code).**
2. **Need a complete enterprise kit now → Mantine (React, CSS vars) or Ant Design (tokens+CSS-in-JS, i18n strength).**
3. **Dashboards/charts domain → Tremor (copy-first) over your primitives.**
4. **Framework-agnostic presentational system → daisyUI-style CSS variables/classes + native semantics.**
5. **Tokens first in every case:** semantic tokens (intent names) → component styles consume only semantics; derive scales from seeds (antd lesson); generate from one source (Tailwind/Mantine lesson).
6. **Ship agent surfaces:** MCP/skill/docs-as-code (shadcn, Mantine) so AI assistants compose components correctly.

## Common mistakes

- Fusing behaviour + presentation (can't retheme; can't reuse a11y).
- Hand-rolling focus traps/menus instead of primitives.
- Copy-first installs never updated; npm majors upgraded without codemod review.
- Dynamic Tailwind class construction the scanner can't see (build lookup maps instead).

## Related

- [design-systems skill](../skills/design-systems/SKILL.md) · [ui-ux-design skill](../skills/ui-ux-design/SKILL.md) · [rendering-strategies.md](rendering-strategies.md)
