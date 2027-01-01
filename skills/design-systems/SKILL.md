# Skill: design-systems

## Skill description

Build reusable design systems: token architecture (seed → semantic → component), themed component libraries (headless + styled, copy-first vs npm), documentation/adoption mechanics, and governance that keeps design and code in lockstep.

## When to activate

- Creating/shared theming across products, brands, or dark/light modes.
- Choosing component-library strategy (Radix+recipes, Mantine/antd, daisyUI, Tremor).
- Token pipeline, Figma→code sync, or system adoption problems.

## Core concepts

- **Token layers:** primitives (raw values) → semantic (intent: `surface`, `primary`) → component (scoped). Components consume semantic tokens only — this is what Ant Design's seed→token pipeline and Tailwind `@theme` both implement.
- **Distribution models:** (1) npm library (Mantine/antd/HeroUI) — versioned, opinionated; (2) copy-first registry (shadcn/ui, Tremor, Motion Primitives) — owned source, manual updates; (3) CSS plugin (daisyUI) — variables + classes, framework-agnostic.
- **Behaviour vs presentation split:** headless primitives (Radix/React Aria) own a11y/keyboard; themes own pixels. Never fuse them accidentally.

## Technical explanations

### Semantic token theming (Tailwind v4 style)

```css
@theme {
  --color-surface: oklch(1 0 0);
  --color-on-surface: oklch(0.21 0.01 240);
  --color-primary: oklch(0.55 0.22 264);
}
.dark {
  --color-surface: oklch(0.18 0.01 240);
  --color-on-surface: oklch(0.95 0.01 240);
}
```
Components reference `bg-surface text-on-surface` — one attribute (`data-theme`/`.dark`) re-themes everything.

### Token derivation (antd model)

Seed (`colorPrimary`) → derived scales (hover/active/bg) → component tokens. Implement the same derivation in your pipeline so a brand-colour change propagates coherently instead of hand-editing 40 values.

## Architecture patterns

- **Registry distribution:** components as JSON manifest + source files installed by CLI (shadcn/ui `registry.json` model), with codemods for upgrades (`diff`/`migrate`).
- **Theme object → CSS variables:** Mantine model — one typed theme generates variables for runtime switching and SSR.
- **Style-only entry:** publish CSS/variables standalone for non-React consumers (antd `index-style-only`).
- **Docs as executable spec:** Storybook with all states/themes/viewports per component; Chromatic-style visual regression.

## Practical implementation techniques

- Name tokens by intent (`text-primary`, `border-danger`), never by raw hue in components (`text-blue-500` is debt).
- Version tokens like APIs: renames are breaking changes; ship codemods.
- Component API: compound subcomponents + `asChild` slots; style props (`className`, CSS vars) for escape hatches.
- Provide an MCP/skill surface so agents discover components correctly (shadcn/ui and Mantine both ship these).

## Best practices

- Dogfood the system in your own flagship app first.
- Contribution path: primitives upstream → internal recipes → app code (in that order).
- Sunset rules: deprecated components get codemods + removal dates, not forever-fallbacks.

## Common mistakes

- Components hardcoding hex/spacing values; theme files nobody imports.
- Two styling engines (CSS Modules + Emotion) without a decision.
- Copy-first installs never updated (pin registry snapshots; apply diffs deliberately).
- Design tokens in Figma and code drifting (single source: generate one from the other).
- Shipping visual components without behaviour contracts (focus/ARIA) — pair with headless primitives.

## Performance considerations

- Tree-shaken ESM/subpath imports; CSS variables over runtime CSS-in-JS where CSP/SSR matters.
- Scoped layers (`@layer`) + specificity discipline; avoid global element selectors in libraries.

## Security considerations

- Copy-first/CLI installs execute with user privileges — review registry sources before `add`/`apply`.
- Rich-text rendering in components must sanitise; token values from user input must be validated before CSS generation.

## Testing guidance

- Visual regression per component × theme × state; axe per component; token-contrast linting.
- API snapshot tests for component props; codemod round-trip tests on fixture apps (shadcn/ui `packages/tests` model).

## Relevant GitHub references

- Tailwind CSS: https://github.com/tailwindlabs/tailwindcss — [analysis](../../repositories/frontend/tailwindcss.md)
- shadcn/ui: https://github.com/shadcn-ui/ui — [analysis](../../repositories/frontend/shadcn-ui.md)
- Radix: https://github.com/radix-ui/primitives — [analysis](../../repositories/ui-ux/radix-primitives.md)
- Mantine: https://github.com/mantinedev/mantine — [analysis](../../repositories/ui-ux/mantine.md)
- Ant Design tokens: https://github.com/ant-design/ant-design — [analysis](../../repositories/ui-ux/ant-design.md)
- daisyUI themes: https://github.com/saadeghi/daisyui — [analysis](../../repositories/ui-ux/daisyui.md)
- Tremor (dashboard kit): https://github.com/tremorlabs/tremor — [analysis](../../repositories/ui-ux/tremor.md)

## Further learning resources

- [`architecture-patterns/component-architectures.md`](../../architecture-patterns/component-architectures.md), [`code-examples/design-system/`](../../code-examples/README.md).
