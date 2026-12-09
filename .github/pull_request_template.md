## What and why

<!-- What does this change, and why? Link the issue if there is one. -->

## Checklist

- [ ] Every new or changed component has a story under `Components/{Primitives,Atoms,Molecules,Organisms}/…`, with every prop in `args` + `argTypes` and every handler wired to `fn()`
- [ ] Checked in every brand, in light and dark, using the Storybook toolbar
- [ ] `pnpm test:visual` passes against baselines from `main`; visual changes are intended and shown in a screenshot grid
- [ ] `pnpm changeset` added if a published package changed (`@ds/tokens`, `@ds/theme`, `@ds/react`)

## Manual accessibility check

Automated axe checks catch only part of WCAG 2.2 / EN 301 549. For changed interactive components:

- [ ] Keyboard only: everything reachable and operable, logical order, no traps, Esc closes overlays, focus returns to the trigger
- [ ] Focus indicator clearly visible in every brand and mode (WCAG 2.4.7, 2.4.11)
- [ ] Screen reader (VoiceOver or NVDA): name, role, state and changes are announced
- [ ] Zoom to 400% / 320 CSS px width: no loss of content or horizontal scroll (1.4.10)
- [ ] Pointer targets at least 24 × 24 CSS px (2.5.8)
- [ ] No user-facing text or `aria-label` hard-coded: all copy comes in via props
- [ ] Headings use an `as` / `headingAs` prop, never a hard-coded level
