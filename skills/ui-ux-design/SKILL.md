# Skill: ui-ux-design

## Skill description

Design usable, accessible, beautiful interfaces grounded in component behaviour: information hierarchy, interaction patterns with correct keyboard/focus/ARIA semantics, responsive layout, motion with purpose, and validation with real users/tasks.

## When to activate

- Designing screens, flows, forms, dashboards, or empty/loading/error states.
- Choosing/buying component patterns (dialog, menu, combobox, toast).
- Accessibility remediation or responsive/mobile problems.

## Core concepts

- **Hierarchy first:** one primary action per view; visual weight (size/contrast/space) encodes priority before colour does.
- **Patterns have platform contracts:** dialog = focus trap + Escape + return-focus; menu = arrow-key roving focus; tabs = `tablist` semantics. Use headless primitives that implement the contract (Radix, React Aria) instead of hand-rolling.
- **States are design:** default/hover/focus-visible/active/disabled/loading/error/empty — every interactive element needs all of them defined.
- **Motion communicates:** entrances explain spatial origin; feedback animations confirm actions; decorative motion is cuttable.

## Technical explanations

### Accessible dialog contract (Radix-style)

```tsx
<Dialog.Root>
  <Dialog.Trigger asChild><Button>Delete project</Button></Dialog.Trigger>
  <Dialog.Portal>
    <Dialog.Overlay className="fixed inset-0 bg-black/50" />
    <Dialog.Content onCloseAutoFocus={(e) => e.preventDefault()}>
      <Dialog.Title>Delete project?</Dialog.Title>
      <Dialog.Description>This cannot be undone.</Dialog.Description>
      {/* focus trapped, Escape closes, focus returns to trigger */}
    </Dialog.Content>
  </Dialog.Portal>
</Dialog.Root>
```

### Form usability rules

- Labels always visible (never placeholder-only); hints before fields, errors after submit *and* inline on blur.
- `aria-describedby`/`aria-invalid` wiring; error summary focused on submit failure.
- Sensible input modes (`inputmode`, `autocomplete` tokens), 44px+ touch targets.

## Architecture patterns

- **Headless behaviour + themed presentation:** Radix/React Aria primitives underneath, your tokens/classes on top (shadcn/ui model).
- **Polymorphic primitives:** `asChild`/slot composition so one Button styles `<a>` or `<button>` correctly.
- **Layout systems:** spacing scale (4/8pt), grid columns, container queries; mobile-first stacking → multi-column.

## Practical implementation techniques

- Icon-only buttons: `aria-label` + tooltip; never icon-only meaning without text alternative.
- Loading: skeletons matching final layout (no CLS); optimistic UI only where rollback is safe.
- Empty states teach the next action; error states say what happened + how to recover + retry.

## Best practices

- Design the keyboard path for every widget (tab order, arrows, Escape, typeahead where apt).
- Test contrast (4.5:1 body text), focus visibility, and 200% zoom/reflow.
- Prefer native elements (`<dialog>`, `<select>`, `<details>`) before custom widgets.

## Common mistakes

- Placeholder-as-label; colour-only status; div-buttons without keyboard handlers.
- Modals without focus trap/return; `aria-hidden` on focused descendants.
- Animation on every mount (motion sickness, perf) with no reduced-motion path.
- Touch targets < 44px; hover-only affordances on touch devices.

## Performance considerations

- CSS-first theming and transform-only motion keep UI at 60fps; avoid layout animations.
- Lazy-load charts/editors/3D below the fold; skeletonise async regions.

## Security considerations

- Never render user HTML unsanitised; external links `rel="noopener noreferrer"`.
- Confirmation for destructive actions; show exactly what will be deleted.

## Testing guidance

- Usability: 5-user task tests for critical flows; analytics for drop-off points.
- A11y: axe + keyboard + screen-reader pass (NVDA/VoiceOver) per widget; Storybook a11y docs.
- Visual regression for component states (all states, both themes).

## Relevant GitHub references

- Radix Primitives: https://github.com/radix-ui/primitives — [analysis](../../repositories/ui-ux/radix-primitives.md)
- shadcn/ui: https://github.com/shadcn-ui/ui — [analysis](../../repositories/frontend/shadcn-ui.md)
- Motion Primitives: https://github.com/ibelick/motion-primitives — [analysis](../../repositories/ui-ux/motion-primitives.md)
- HeroUI: https://github.com/heroui-inc/heroui — [analysis](../../repositories/ui-ux/nextui.md)

## Further learning resources

- [`architecture-patterns/component-architectures.md`](../../architecture-patterns/component-architectures.md), WAI-ARIA Practices, WCAG 2.2.
