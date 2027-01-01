# Repository Analysis: nextui-org/nextui (now heroui-inc/heroui)

| Field | Value |
| --- | --- |
| GitHub URL | https://github.com/nextui-org/nextui (redirects to https://github.com/heroui-inc/heroui) |
| Owner | HeroUI (formerly NextUI) |
| Branch inspected | `v3` (accessed 2027-01-01) |
| Availability | Active, not archived — listed URL redirects to `heroui-inc/heroui` (verified via GitHub API) |
| License | Apache-2.0 |
| Primary languages | TypeScript, React, Tailwind CSS |
| Category | UI/UX and component engineering |
| Related skills | [`design-systems`](../../skills/design-systems/SKILL.md), [`ui-ux-design`](../../skills/ui-ux-design/SKILL.md), [`frontend-engineering`](../../skills/frontend-engineering/SKILL.md) |

## Main purpose

NextUI (now HeroUI) is a React component library with Tailwind-based theming, compound components, and accessibility built on React Aria. The listed `nextui-org/nextui` URL is the same repository as `heroui-inc/heroui` after the org/name rename; the inspected default branch is `v3`.

## Verified observations

### Technology stack and structure

- Turborepo/pnpm monorepo: `packages/{react,styles,standard,storybook,testing}`, `apps/`; React sources under `packages/react/src/{components,hooks,utils}`, `styles.css` entry; ESLint flat config, lint-staged, commitlint.
- Licensed Apache-2.0. v3 line (branch `v3`) is the current default branch inspected here; v2-era API differs — always check the branch/version you install.

### Architecture

- **Component architecture:** `packages/react/src/components/` contains compound components (card, button, modal/dialog, tabs, table, etc.); `hooks/` + `utils/` hold shared behaviour (press handling, DOM refs, aria helpers).
- **Styling layer:** `packages/styles/` provides Tailwind theme/plugin tokens and component-level CSS-variable theming (semantic colours, radii, opacities); `packages/standard/` aligns tokens with a cross-framework standard.
- **React Aria foundation:** interactive behaviour (focus, keyboard, aria attributes) delegates to React Aria primitives, mirroring the Radix pattern in shadcn/ui (different primitive source, same headless idea).

### Implementation techniques and performance strategies

- Tailwind v4 CSS-first theming (`@theme`-style tokens in `packages/styles`) avoids JS config and enables tree-shaken utilities.
- Compound subcomponents (`Card.Header`, `Modal.Backdrop`, ...) keep APIs discoverable without prop explosion.
- Per-component CSS entry (`styles.css`) allows importing only needed themes.

### Security considerations

- Licensed Apache-2.0 (notice preservation required). Behaviour from React Aria sets correct ARIA semantics; consumers must still label icon-only buttons and manage focus return for dialogs.
- The org/repo rename (`nextui` → `heroui`) means auditing old lockfiles/imports when upgrading across the rename.

### Testing methodology

Package-level tests with a shared `packages/testing` harness + Storybook (`packages/storybook`); CI in `.github/workflows/` runs lint/build/test per package (verified presence; exact runner per package in its `package.json`).

## Design patterns discovered

- **Rename-resilient publishing:** repo moved org+name; docs note the redirect explicitly so old links keep resolving.
- **Aria-foundation components:** buy accessibility, own presentation (same pattern as Radix-based libraries, different primitive source).
- **Standards package:** token/theme normalisation shared across frameworks (`packages/standard`).

## Limitations and trade-offs

- v2→v3 is a breaking redesign; code samples from older NextUI versions will not transfer directly.
- Tailwind is a hard styling dependency — non-Tailwind stacks pay integration tax.
- Rename churn (NextUI→HeroUI) complicates search of historical issues/docs.

## Lessons learned

1. When a project rebrands, keep redirects and document the mapping in your own index (as done here) so future agents don't chase dead links.
2. Building on React Aria vs Radix is a real fork: Aria gives full-spectrum primitives (tables, grids); Radix gives smaller, DOM-close primitives. Choose per component inventory.
3. Ship a standards/token package between design tokens and components so themes port across frameworks.

## Practical applications

Modern React + Tailwind product UIs wanting styled, accessible components without building them.

## Recommendations (our guidance, not upstream claims)

- Pin the major version (v3) and re-check APIs if you hold v2-era code; update imports per the upstream migration guide.
- Verify whether your needed components are Aria-backed (full a11y) vs CSS-only before adopting.

## Important source links

- [README ( heroui-inc/heroui )](https://github.com/heroui-inc/heroui/blob/v3/README.md)
- [packages/react/src/components](https://github.com/heroui-inc/heroui/tree/v3/packages/react/src/components)
- [packages/react/src/index.ts](https://github.com/heroui-inc/heroui/blob/v3/packages/react/src/index.ts)
- [packages/styles](https://github.com/heroui-inc/heroui/tree/v3/packages/styles)
- [packages/standard](https://github.com/heroui-inc/heroui/tree/v3/packages/standard)
