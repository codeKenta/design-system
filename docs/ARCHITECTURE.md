# Design System — Architecture (v1 plan)

Status: draft, agreed in planning interview 2026-12-05.

## 1. Goals

- A token-driven, multi-brand React design system where **a theme is data**: one JavaScript object,
  validated against a schema, turned into CSS custom properties.
- Later: **instant theme generation** (from a prompt or form) with no rebuild, and consumption by
  **chat-based generative UI** (a model composes our components from a JSON tree). Neither is built
  in v1, but nothing in v1 may block them.
- Accessibility enforced by tooling: WCAG 2.2 A + AA, EN 301 549.
- Locale-agnostic: no i18n layer, all copy and every `aria-label` via props.

## 2. Decisions

| Area                   | Decision                                                                                                                      | Why                                                                                                              |
| ---------------------- | ----------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| Language               | TypeScript, React 19 for components                                                                                           | shadcn / Radix are React                                                                                         |
| Framework reach        | Framework-agnostic core (tokens, theme, CSS); React component layer, RSC-safe (`'use client'` only on interactive components) | Works in Next.js, Vite, Remix; a future non-React layer can reuse the core                                       |
| Styling                | **vanilla-extract** (theme contract + `recipes` + `sprinkles`), zero runtime                                                  | Typed token contract; finite variant props; consumers get plain CSS; runtime themes are just new variable values |
| Interactive primitives | Radix primitives, using shadcn components as the structural reference, restyled in vanilla-extract                            | shadcn's Tailwind classes cannot express our tokens; its structure and a11y wiring are what we keep              |
| Methodology            | Atomic Design: Primitives, Atoms, Molecules, Organisms. Templates and Pages belong in apps, not here                          | Matches the Storybook title rule                                                                                 |
| Token tiers            | 3 tiers: **core → semantic → component**                                                                                      | A generator mostly writes core + a few choices; everything else resolves                                         |
| Colour                 | Brand **seed colours** → OKLCH tonal scales → semantic mapping per mode, with an AA contrast check at build time              | Makes generated themes safe by construction                                                                      |
| Colour output          | Compute in OKLCH, **emit sRGB hex**                                                                                           | Avoids browser-support issues with `oklch()`                                                                     |
| Modes                  | Every brand has `light` and `dark`                                                                                            | Requirement                                                                                                      |
| Brands in v1           | 2 invented brands (see §5)                                                                                                    | Proves multi-brand switching and the a11y matrix                                                                 |
| Theme application      | Build-time CSS per brand × mode **and** runtime injection                                                                     | Fast first paint for known brands; instant preview for generated ones                                            |
| Responsive             | Primitives accept responsive values, using breakpoints as tokens                                                              | Generated UIs adapt without custom CSS                                                                           |
| Fonts                  | Font family stack is a token; apps load the font files                                                                        | Keeps the library small and agnostic                                                                             |
| Icons                  | `lucide-react` behind our `Icon`; size and colour from tokens; decorative unless given a `label`                              | shadcn default, consistent API                                                                                   |
| Props source of truth  | One **Zod schema per component** → TS props type, Storybook `argTypes`, and a JSON manifest for generative UI                 | One definition, no drift between docs, types and the model's catalog                                             |
| Repo                   | pnpm workspaces + Turborepo, GitHub Actions                                                                                   |                                                                                                                  |
| Releases               | Changesets, semver per package, published to a **private** registry                                                           |                                                                                                                  |
| Browser baseline       | Chrome/Edge 105+, Safari 16+, Firefox 110+ (container queries + cascade layers)                                               | Lets components use `@container` and `@layer` freely                                                             |
| Cascade layers         | All library CSS in `@layer ds.reset, ds.theme, ds.components, ds.utilities` (via vanilla-extract `layer()`)                   | App styles outside the layers win without specificity wars                                                       |
| Visual regression      | Playwright screenshots, run **locally** during development; baselines committed                                               | Free and fast; not a CI gate (see §8)                                                                            |
| Stories                | Live in `apps/storybook`, not co-located                                                                                      |                                                                                                                  |

## 3. Monorepo layout

```
design-system/
├─ packages/
│  ├─ tokens/          @ds/tokens   — pure TS, no React, no CSS tooling
│  │  ├─ schema/       token schema types + Zod, allowed value sets
│  │  ├─ brands/       brand inputs (seeds + choices) for the 2 v1 brands
│  │  ├─ resolve/      brand input → full token object {core, semantic, component} × {light, dark}
│  │  ├─ color/        OKLCH scale generation, contrast checks
│  │  └─ css/          token object → CSS custom properties (string), names
│  ├─ theme/           @ds/theme    — vanilla-extract contract + build-time theme CSS + runtime apply
│  ├─ react/           @ds/react    — components, recipes, sprinkles, prop schemas, manifest
│  └─ eslint-config/   house rules (see §8)
├─ apps/
│  └─ storybook/       stories, docs, a11y + visual regression
├─ docs/
└─ turbo.json, pnpm-workspace.yaml
```

Dependency direction: `tokens` ← `theme` ← `react` ← `storybook`. `tokens` and the CSS emitted by
`theme` never depend on React.

## 4. Token layer

### 4.1 Tiers

```
core        raw scales; theme-independent of mode (except colour scales)
  color.<palette>.<50..950>   generated from seeds (primary, neutral, accent, success, warning, danger, info)
  space.<0..N>                from SPACE_VALUES
  fontSize.<step>, fontWeight, lineHeight, letterSpacing, fontFamily.{sans, serif, mono}
  radius.<step>, borderWidth.<step>, shadow.<step>, duration.<step>, easing.<name>
  breakpoint.{sm, md, lg, xl}, zIndex.<layer>

semantic    global meaning, one value set per mode; references core
  color.{background, surface, surfaceRaised, surfaceSunken, text, textMuted, textInverse,
         border, borderStrong, focusRing, overlay,
         primary, primaryHover, primaryActive, onPrimary, (same for secondary/danger/success/warning/info),
         disabled, onDisabled}
  space.{3xs, 2xs, xs, sm, md, lg, xl, 2xl, 3xl}
  radius.{control, container, pill, none}
  typography.{display, heading1..6, body, bodySm, label, caption, code} → {family, size, weight, lineHeight, letterSpacing}
  elevation.{raised, overlay, modal}, motion.{fast, base, slow}, focus.{width, offset}

component   local tokens, used only by the named component; defaults are references to semantic
  button.{paddingX, paddingY, radius, gap, fontWeight}   → e.g. button.radius = {semantic.radius.control}
  input.{…}, card.{…}, dialog.{…}, …
```

Rules:

- Components read **semantic** tokens and **their own** component tokens. Never core, never another
  component's tokens.
- A component token is added only when a brand must be able to diverge for that component alone.
  The default is to use semantic tokens.
- Values are references (`{semantic.radius.control}`) or literal CSS values. The resolver flattens
  references, and cycles are a build error.

### 4.2 Constrained values

Range-type values are validated against predefined sets. Each set is both a TS literal union and a
Zod enum, so the editor flags a wrong value and so does a generated theme at runtime. Examples:

```ts
export const SPACE_VALUES = [
  '0',
  '0.125rem',
  '0.25rem',
  '0.375rem',
  '0.5rem',
  '0.75rem',
  '1rem',
  '1.25rem',
  '1.5rem',
  '2rem',
  '2.5rem',
  '3rem',
  '4rem',
  '5rem',
  '6rem',
] as const;
export const FONT_WEIGHTS = ['300', '400', '500', '600', '700', '800'] as const;
export const FONT_SIZES = [
  '0.75rem',
  '0.875rem',
  '1rem',
  '1.125rem',
  '1.25rem',
  '1.5rem',
  '1.875rem',
  '2.25rem',
  '3rem',
  '3.75rem',
] as const;
export const LETTER_SPACINGS = [
  '-0.025em',
  '-0.0125em',
  '0',
  '0.0125em',
  '0.025em',
  '0.05em',
] as const;
export const RADII = [
  '0',
  '0.125rem',
  '0.25rem',
  '0.375rem',
  '0.5rem',
  '0.75rem',
  '1rem',
  '9999px',
] as const;
```

Free-form values (font family stacks, easing curves, shadows) are validated by shape, not by a set.

### 4.3 Brand input → theme

```ts
const fjord = defineBrand({
  name: 'fjord',
  seeds: { primary: '#2563eb', neutral: '#64748b', accent: '#0891b2' /* status seeds… */ },
  typography: { sans: 'Inter, system-ui, sans-serif', serif: '…', mono: '…', scale: 'default' },
  shape: { radius: 'rounded' }, // maps to semantic.radius.*
  density: 'comfortable', // maps to semantic.space.* steps
  overrides: { component: { button: { fontWeight: '600' } } }, // optional, validated
});

const theme = resolveTheme(fjord); // { light: Tokens, dark: Tokens }, validated, contrast-checked
```

The future generator produces a `BrandInput` (small, safe surface) or, at most, overrides. It never
writes raw CSS.

### 4.4 Contrast guarantees

`resolveTheme` checks the defined pairs (text/background, onPrimary/primary, border/surface for
non-text 3:1, focusRing/background 3:1, and so on) in both modes and fails with a readable report.
Build-time brands fail CI; generated themes are rejected or auto-adjusted along the tonal scale.

### 4.5 CSS variables

- Naming: `--ds-<tier>-<path>`, e.g. `--ds-color-surface`, `--ds-button-radius`. Core variables are
  emitted only where a semantic or component variable needs them; components never use them.
- Scoping: `[data-ds-brand="fjord"][data-ds-mode="dark"] { … }`. Set the attributes on `<html>`
  (recommended) or on a theme root.
- **Portals:** Radix portals render into `body`. If the theme root is not `<html>`, `ThemeRoot`
  provides the portal container so dialogs, menus and toasts inherit the theme.

## 5. v1 brands (fictional)

|              | **Fjord**           | **Ember**                 |
| ------------ | ------------------- | ------------------------- |
| Character    | cool, calm, rounded | warm, editorial, sharp    |
| Primary seed | blue                | terracotta / orange       |
| Typography   | sans throughout     | serif headings, sans body |
| Radius       | rounded             | near-square               |
| Density      | comfortable         | compact                   |

They are deliberately far apart, so tokens that leak or get hard-coded show up in visual regression.

## 6. Theme package (`@ds/theme`)

- `vars`: `createThemeContract()` generated from the token schema shape. This is the only way
  `.css.ts` files reference tokens.
- Build time: `createGlobalTheme(selector, vars, values)` for every brand × mode →
  `@ds/theme/css/fjord.css`, `ember.css` (or one combined file).
- Runtime: `applyTheme(target, resolvedTokens)` sets the variables inline (via `assignInlineVars`),
  or `themeToCss(resolvedTokens, selector)` returns a `<style>` string. Generated themes need no
  build.
- `ThemeRoot` (React, in `@ds/react`): sets brand and mode attributes, provides the portal
  container, and optionally applies a runtime theme.

## 7. Component layer (`@ds/react`)

### 7.1 Per-component structure

```
Button/
  Button.tsx          component ('use client' only if interactive)
  Button.css.ts       vanilla-extract recipe; reads vars.semantic.* and vars.component.button.*
  Button.schema.ts    Zod props schema; exports the props type, argTypes metadata, manifest entry
  index.ts

apps/storybook/stories/Atoms/Button.stories.tsx   (+ Button.mdx)
```

### 7.2 v1 component set

| Layer      | Components                                                                                                                        |
| ---------- | --------------------------------------------------------------------------------------------------------------------------------- |
| Primitives | Box, Stack, Inline, Grid, Container, VisuallyHidden                                                                               |
| Atoms      | Text, Heading, Link, Icon, Button, IconButton, Label, Input, Textarea, Checkbox, Radio, Switch, Badge, Avatar, Spinner, Separator |
| Molecules  | FormField, Select, RadioGroup, Card, Alert, Tooltip, Tabs, Breadcrumb                                                             |
| Organisms  | Dialog, DropdownMenu, Toast, Accordion, Table, Header/Nav                                                                         |

Primitives have their own Storybook group: `Components/Primitives/Name`.

### 7.3 API conventions

- **Copy via props only**, including every `aria-label`. Components that need an accessible name
  without visible text (IconButton, Spinner, Avatar fallback, Dialog close, Breadcrumb nav,
  Pagination) make that prop **required** in their types.
- **Heading level is a prop**: `Heading as="h1".."h6"`, with the visual `size` separate from the
  level. Any component that renders a heading (Card, Dialog, Alert, Accordion) exposes
  `headingAs`, so it never hard-codes a level.
- Variants are finite unions (`variant`, `size`, `tone`). There are no `className` or `style` style
  overrides in the generative-UI manifest; `className` stays available for app escape hatches.
- Layout primitives take token keys only: `gap="md"` or `gap={{ base: 'sm', md: 'lg' }}`.
- `asChild` (Radix Slot) where shadcn has it, e.g. Button as a link.
- Forms: FormField wires `id`, `aria-describedby` (hint + error), `aria-invalid` and `required`
  onto its control.

### 7.4 Generative-UI readiness (no renderer in v1)

- `@ds/react/manifest` exports every component's JSON schema (from Zod): name, atomic layer,
  serialisable props, allowed children, slot props.
- A `render(tree)` renderer and a test chat come later and only use the manifest.

## 8. Quality gates (CI on every PR)

| Gate                              | Tool                                                                                                                                                                                              | Fails on                                            |
| --------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------- |
| Types                             | `tsc` across the workspace                                                                                                                                                                        | any error                                           |
| Token validation                  | `@ds/tokens` test: schema, references, contrast                                                                                                                                                   | an invalid value, a broken reference, an AA failure |
| Unit / interaction                | Vitest + Storybook play functions                                                                                                                                                                 | test failure                                        |
| **a11y**                          | Storybook Vitest addon + `addon-a11y` (axe, tags `wcag2a, wcag2aa, wcag21a, wcag21aa, wcag22aa`), `a11y.test: 'error'`, run once per **brand × mode** (Vitest projects setting Storybook globals) | any violation                                       |
| Keyboard / focus                  | play functions for interactive components (Tab order, Esc, arrow keys, focus return)                                                                                                              | test failure                                        |
| Visual regression (local, not CI) | Playwright screenshots per story × brand × mode, `pnpm test:visual`; run before opening a PR, baselines committed and updated with `--update-snapshots`                                           | an unapproved diff                                  |
| Lint: copy                        | `react/jsx-no-literals` in `packages/react`                                                                                                                                                       | a raw string in JSX                                 |
| Lint: tokens                      | custom rule: no raw colour, length or font values in `.css.ts`; only `vars.*`                                                                                                                     | a raw value                                         |
| Lint: stories                     | custom check: every exported component has a story file whose title matches its layer                                                                                                             | a missing story                                     |
| Lint: stories args                | custom check: every schema prop appears in `args` and `argTypes`; handlers use `fn()`                                                                                                             | a missing prop                                      |

Note: axe catches only part of WCAG 2.2 / EN 301 549. The keyboard play tests and a manual review
checklist in the PR template cover the rest (reflow, target size, focus appearance, screen reader
check).

## 9. Storybook

- Toolbar globals: **brand** (fjord, ember) and **mode** (light, dark). A decorator wraps each story
  in `ThemeRoot`.
- Story rules as specified, extended with the Primitives group: titles `Components/{Primitives,Atoms,Molecules,Organisms}/Name`; every prop in
  `args` + `argTypes` (generated from the Zod schema, with descriptions); handlers use `fn()`; one
  shared `render`; extra stories only for states with their own tokens (disabled, error, inverse,
  tones).
- MDX docs per component use `<Controls>` as the prop reference.
- A Foundations section renders the token tables per brand and mode (colours with contrast ratios,
  type scale, spacing, radius).

## 10. Milestones

| #   | Milestone               | Done when                                                                                                                              |
| --- | ----------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| M0  | Scaffold                | pnpm + Turbo workspace, TS, ESLint, Vitest, Storybook, GitHub Actions running a green empty pipeline                                   |
| M1  | Tokens                  | schema + value sets, 2 brands, resolver, OKLCH scales, contrast check, CSS output, tests                                               |
| M2  | Theme + Storybook shell | vanilla-extract contract, build/runtime theme, ThemeRoot, brand/mode toolbar, Foundations pages, a11y matrix + visual regression wired |
| M3  | Primitives + atoms      | 6 + 16 components with schemas, stories, a11y and keyboard tests                                                                       |
| M4  | Molecules               | 8 components                                                                                                                           |
| M5  | Organisms               | 6 components                                                                                                                           |
| M6  | Manifest                | JSON manifest export + docs; groundwork for the renderer and theme generator                                                           |

## 11. Resolved questions

1. Visual regression: Playwright snapshots run locally during development, not in CI. Baselines are
   committed. Fonts render differently per OS, so baselines are generated in the official Playwright
   Docker image (`pnpm test:visual` wraps it) to keep diffs stable across machines.
2. Registry: private. Exact host (e.g. GitHub Packages) and the npm scope are set at M0.
3. Browser baseline: container queries + cascade layers supported (§2).
4. Stories live in `apps/storybook`.
5. Primitives get their own Storybook group.
6. Releases: Changesets with semver per package.
