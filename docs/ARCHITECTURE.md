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
| Responsive             | Primitives accept responsive values; breakpoints are build-time constants (CSS variables cannot be used in media queries)     | Generated UIs adapt without custom CSS                                                                           |
| Fonts                  | Font family stack is a token; apps load the font files                                                                        | Keeps the library small and agnostic                                                                             |
| Icons                  | `lucide-react` behind our `Icon`; size and colour from tokens; decorative unless given a `label`                              | shadcn default, consistent API                                                                                   |
| Props source of truth  | One **Zod schema per component** → TS props type, Storybook `argTypes`, and a JSON manifest for generative UI                 | One definition, no drift between docs, types and the model's catalog                                             |
| Repo                   | pnpm workspaces + Turborepo, GitHub Actions                                                                                   |                                                                                                                  |
| Releases               | Changesets, semver per package, published to a **private** registry                                                           |                                                                                                                  |
| Browser baseline       | Chrome/Edge 105+, Safari 16+, Firefox 110+ (container queries + cascade layers)                                               | Lets components use `@container` and `@layer` freely                                                             |
| Cascade layers         | All library CSS in `@layer ds.reset, ds.theme, ds.components, ds.utilities` (via vanilla-extract `layer()`)                   | App styles outside the layers win without specificity wars                                                       |
| Visual regression      | Playwright screenshots, run **locally** during development; baselines kept per checkout, not committed                        | Free and fast; not a CI gate (see §8)                                                                            |
| Stories                | Live in `apps/storybook`, not co-located                                                                                      |                                                                                                                  |

## 3. Monorepo layout

```
design-system/
├─ packages/
│  ├─ tokens/          @ds/tokens   — pure TS, no React, no CSS tooling
│  │  ├─ values.ts     allowed value sets (core scales), breakpoints, z-index
│  │  ├─ schema.ts     the token schema (single source) + derived types
│  │  ├─ validate.ts   Zod theme schema + contrast check → validateTheme()
│  │  ├─ brand.ts      BrandInput (what a brand or generator decides) + its schema
│  │  ├─ presets.ts    brand choices → semantic tokens; component defaults
│  │  ├─ resolve.ts    BrandInput → Theme {light, dark}, contrast-adjusted
│  │  ├─ color/        OKLCH palettes, contrast pairs
│  │  ├─ css.ts        Theme → CSS custom properties
│  │  └─ brands/       fjord, ember, saasy, wireframe
│  ├─ theme/           @ds/theme    — vanilla-extract contract + build-time theme CSS + runtime apply
│  ├─ react/           @ds/react    — components, recipes, sprinkles, prop schemas, manifest
│  ├─ blocks/          @ds/blocks   — page-section blocks in suites (docs/BLOCKS.md)
│  └─ eslint-config/   house rules (see §8)
├─ apps/
│  ├─ storybook/       stories, docs, a11y + visual regression
│  └─ theme-editor/    Next.js app + Hono API + SQLite: create, verify, export themes (docs/THEME-EDITOR.md)
├─ docs/
└─ turbo.json, pnpm-workspace.yaml
```

Dependency direction: `tokens` ← `theme` ← `react` ← `blocks` ← `storybook`, `theme-editor`. `tokens` and the CSS emitted by
`theme` never depend on React.

## 4. Token layer

### 4.1 Tiers

The schema lives in `packages/tokens/src/schema.ts`; types, validation, CSS names and (M2) the
vanilla-extract contract are derived from it.

```
core        raw scales, not part of a theme (values.ts + generated palettes)
  SPACE_SCALE, FONT_SIZE_SCALE, FONT_WEIGHT_SCALE, LINE_HEIGHT_SCALE, LETTER_SPACING_SCALE,
  RADIUS_SCALE, BORDER_WIDTH_SCALE, DURATION_SCALE; colour palettes 50…950 per seed

semantic    global meaning, one value set per mode (what components read)
  color       background, surface, surfaceRaised, surfaceSunken, surfaceInverse,
              text, textMuted, textInverse, border, borderStrong, focusRing, overlay,
              disabled, onDisabled, and per intent (primary, accent, neutral, success,
              warning, danger, info): <intent>, <intent>Hover, <intent>Active,
              on<Intent>, <intent>Subtle, <intent>Text
  space       3xs, 2xs, xs, sm, md, lg, xl, 2xl, 3xl
  radius      none, control, container, pill
  borderWidth default, strong        focus   width, offset
  font        sans, serif, mono
  typography  display, heading1…6, body, bodySm, label, caption, code
              → { family, size, weight, lineHeight, letterSpacing }
  elevation   raised, overlay, modal  motion  fast, base, slow, easeStandard, easeEmphasized

component   local tokens; literal or a typed reference to a semantic token of the same type
  button      paddingX, paddingY, gap, radius, fontWeight, letterSpacing
  card        padding, radius, borderWidth, shadow
```

A `Theme` is `{ name, light: { semantic, component }, dark: { semantic, component } }`, with every
leaf a CSS value.

Rules:

- Components read **semantic** tokens and **their own** component tokens. Never core, never another
  component's tokens.
- A component token is added only when a brand must be able to diverge for that component alone,
  and it defaults to a reference (`button.radius = '{semantic.radius.control}'`). Component tokens
  for further components are added in M3–M5 as the components are built.
- References are typed: `{semantic.space.md}` is accepted for a `space` token only, in TypeScript
  and at runtime.
- Breakpoints and z-index layers are constants, not tokens: CSS custom properties cannot be used
  in media or container queries.

### 4.2 Constrained values

Range-type values come from predefined sets in `values.ts`. Each set is both a TS literal union and
a Zod enum, so the editor flags a wrong value and so does a generated theme at runtime. Free-form
values (font stacks, shadows, easing curves) are validated by shape, with patterns that cannot
close a CSS declaration or rule, so generated values cannot inject CSS.

### 4.3 Brand input → theme

```ts
const fjord = defineBrand({
  name: 'fjord',
  seeds: { primary: '#1f5fbf', neutral: '#64748b', accent: '#0e8a96' }, // status seeds optional
  typography: {
    sans: '…',
    serif: '…',
    mono: '…',
    headings: 'sans',
    headingWeight: '600',
    scale: 'default',
  },
  shape: 'rounded', // sharp | soft | rounded → semantic.radius
  density: 'comfortable', // compact | comfortable → semantic.space
  elevation: 'soft', // flat | soft | pronounced → semantic.elevation
  overrides: { component: { button: { fontWeight: '700' } } }, // optional, typed per token (§4.3.1)
});

const { theme, adjustments } = resolveTheme(fjord); // validated and contrast-checked, or throws
validateTheme(unknownValue); // for themes written by hand or by a generator
```

The future generator produces a `BrandInput` (small, safe surface) or a full `Theme`; both go
through the same validation. It never writes raw CSS.

### 4.3.1 Editable fields

The theme editor and agents edit a `BrandInput`, never a theme or CSS. `EDITABLE_FIELDS` lists
every field they may change, as one flat list:

- **Brand fields:** the seeds (colour picker), fonts (font picker), heading font, heading weight,
  type scale, density, shape and elevation (dropdowns, heading weight a slider).
- **Override fields** (`OVERRIDE_FIELDS`): every semantic token except colours and font stacks,
  and every component token, under `overrides`. Colours stay seed-only so every theme stays
  accessible. Each override applies to both modes.

Each field has a path in the brand input (`overrides.component.button.radius`), a label,
description, editor group and a control: `slider` steps are the core scale's (so a slider can only
land on an allowed value), `select` options are searchable, `color`, `font`, or `text` with a
pattern (shadows). Component fields also list the `{semantic.…}` references they may follow
instead of a literal. The same descriptions fill the brand input's JSON Schema, where every
override is typed down to its allowed values (`brand-input.schema.json`, about 80 KB).

```ts
const result = applyEdits(brand, [
  { path: 'overrides.semantic.radius.control', value: '0.75rem' },
  { path: 'overrides.component.card.shadow', value: null }, // null clears an optional field
]);
if (result.ok)
  result.resolved.theme; // the edited brand, resolved and contrast-checked
else result.issues; // [{ path, message }], written for a person or a model to act on

fieldValue(brand, theme, 'overrides.component.button.radius');
// { value: '9999px', source: 'override', reference: '{semantic.radius.pill}' }
```

### 4.4 Contrast guarantees

`CONTRAST_PAIRS` (color/contrast.ts) lists every colour pair components may combine, with its WCAG
minimum: 4.5:1 for text, 3:1 for control borders and the focus ring. `validateTheme` rejects a
theme that fails any pair, in either mode.

`resolveTheme` makes any seeds pass by construction:

- Text-like colours start at a step of their palette and walk darker (light mode) or lighter (dark
  mode) until they pass, falling back to black or white. Each move is reported in `adjustments`.
- Text on a solid fill is white if that passes, otherwise black; one of them always reaches 4.58:1.
- Hover and active states move away from that text colour, so their contrast only increases.

The test suite checks this for both brands and for 300 random and 8 extreme seed sets.

### 4.5 CSS variables

- Naming: kebab-case, semantic tier omitted: `--ds-color-surface-raised`,
  `--ds-typography-body-line-height`; component tokens keep their component: `--ds-button-radius`.
- Component references are emitted as `var(--ds-radius-control)`, so a runtime change to a semantic
  token also updates the components that reference it.
- Each mode rule sets `color-scheme`, so native controls and scrollbars follow the mode.
- Scoping: `[data-ds-brand="fjord"][data-ds-mode="dark"] { … }`. Set the attributes on `<html>`
  (recommended) or on a theme root. `themeToCss` takes a custom selector for preview roots.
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

### 5.1 Saasy

`saasy` is a modern AI-SaaS brand and the theme editor app's own theme: electric violet primary,
cyan accent and cool slate neutrals; Geist-style sans throughout with an expressive type scale;
rounded surfaces, soft shadows, pill buttons and rounded inputs. Visual tests capture it for
component stories in both modes; the a11y matrix covers every story.

### 5.2 Wireframe

`wireframe` is a third brand for trying out block layouts before any design decision is made, so
nothing on the page reads as a brand choice:

- every seed is a pure grey, status colours included (alerts and toasts still differ by icon and
  title);
- system fonts, sans headings, sharp corners, flat surfaces;
- borders instead of shadows: cards are outlined, and the `section.borderWidth` component token
  draws a rule between stacked blocks. That token is `0` in every other brand.

It resolves and is contrast-checked like any brand, and has a dark mode. Visual tests capture it
only for block stories in light mode; the a11y matrix covers every story in both modes.

## 6. Theme package (`@ds/theme`)

- **Contract** (`@ds/theme/contract`): `vars` (semantic) and `componentVars`, built with
  vanilla-extract's `createGlobalThemeContract` from the token schema, so `vars.color.surface` is
  `var(--ds-color-surface)`. This is the only way `.css.ts` files reference tokens. Kept out of the
  main entry so runtime code does not load vanilla-extract.
- **One CSS generator for build and runtime:** `themeStylesheet(theme)` validates a theme and
  returns `themeToCss` output inside the `ds.theme` layer; it throws `InvalidThemeError` for an
  invalid theme. The build writes it to files; runtime injection uses the same function, so the
  two cannot diverge. (The plan's `createGlobalTheme` was dropped for this reason.)
- **Files:** `@ds/theme/base.css` (theme-root background, text colour, body type, border-box, in
  `ds.reset`), `@ds/theme/fjord.css`, `@ds/theme/ember.css`, `@ds/theme/saasy.css`,
  `@ds/theme/wireframe.css`, and
  `@ds/theme/themes.css` (base + all brands).
- **Runtime:** `injectTheme(theme)` and `injectStylesheet(id, css)` add or replace a
  `<style data-ds-stylesheet>` and return a dispose function. Generated themes need no build.
- **Layers:** `LAYERS` / `LAYER_ORDER_STATEMENT` are shared constants; every stylesheet starts
  with the order statement and `@ds/react` declares the same layers.
- **Reduced motion:** each theme sets all motion durations to `0ms` under
  `prefers-reduced-motion: reduce`.
- **`ThemeRoot`** (React, in `@ds/react`): renders a region with the brand and mode attributes,
  provides it as the portal container (`usePortalContainer`), and applies a runtime `theme` with
  React 19's `<style href precedence>`, which is hoisted and deduplicated, also on the server.
- **Page setup** (recommended): `data-ds-brand` + `data-ds-mode` on `<html>`, and
  `@ds/theme/themes.css` (or base + one brand) loaded before `@ds/react/styles.css`.

## 7. Component layer (`@ds/react`)

### 7.1 Per-component structure

Components live in a folder per atomic layer: `packages/react/src/components/{primitives,atoms,molecules,organisms}/`.

```
atoms/Button/
  Button.tsx          component ('use client' only if interactive); imports only types from the schema
  Button.css.ts       vanilla-extract styles/recipe; reads vars.* and componentVars.button.*
  Button.props.ts     allowed options and defaults as constants (no Zod: safe for runtime code)
  Button.schema.ts    Zod props schema built from those constants: values, defaults, descriptions
  Button.mock.ts      placeholder copy for every text prop (plain JSON), when the component has any
  index.ts            component + props type (no schema: keeps Zod out of the main entry)

packages/react/src/schemas.ts                     registry: name → { layer, schema } (`@ds/react/schemas`)
packages/react/src/mocks.ts                       registry: name → mock (`@ds/react/mocks`)
apps/storybook/stories/Atoms/Button.stories.tsx   args/argTypes from controlsFromSchema(buttonSchema)
```

- Layout props are sprinkles (`styles/sprinkles.css.ts`) in `ds.utilities`: token keys only, and
  responsive values per breakpoint (`gap={{ base: 'sm', md: 'lg' }}`).
- Component styles go in `ds.components`. Layout `Box` surfaces set their paired text colour, so
  surface/text combinations always come from `CONTRAST_PAIRS`.
- `Responsive<T>`, `SpaceOption` and the other token-key types are exported from `@ds/react`.
- Schemas describe serialisable props. `children`, handlers and objects such as `theme` are added
  in the story by hand (`control: false`).
- **Mocks:** every component (and later every block) with text props has a `<Name>.mock.ts` with
  placeholder copy for each of them: string props such as `label`, `title` or `placeholder`, list
  items' labels, and `children` when it takes text. Identifiers (`id`, `name`, `value`, `href`)
  are left out unless a list needs them. Mocks are the single source of copy for stories and for
  previewing a generated layout before it has copy. A unit test derives each component's text props
  from the manifest and fails when a mock misses one; the story check requires stories to use them.

### 7.2 v1 component set

| Layer      | Components                                                                                                                                |
| ---------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| Primitives | Box, Stack, Inline, Grid, Container, VisuallyHidden                                                                                       |
| Atoms      | Text, Heading, Link, Icon, Button, IconButton, Label, Input, Textarea, Checkbox, Radio, Switch, Slider, Badge, Avatar, Spinner, Separator |
| Molecules  | FormField, Select, Combobox, ColorField, RadioGroup, Card, Alert, Tooltip, Tabs, Breadcrumb                                               |
| Organisms  | Dialog, DropdownMenu, Toast, Accordion, Table, Header/Nav                                                                                 |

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
- Checkbox, Radio and Switch are native `<input>`s (not Radix): they submit with forms, need no
  JavaScript to toggle and get keyboard behaviour (Space, radio arrow keys) from the browser. An
  invisible input sits over a token-styled indicator; states are styled with sibling selectors.
- Select is a native `<select>` (not Radix Select), for the same reasons: the browser's own list
  works with keyboard, screen readers, touch and forms, and needs no JavaScript. Only the closed
  field is token-styled; the open list is the browser's. A Radix listbox can be added later if
  styled option lists are needed.
- Combobox is for long lists that need search (fonts, countries); Select stays the default for a
  few options. It follows the WAI-ARIA combobox pattern with a list popup: focus stays in the text
  field, `aria-activedescendant` marks the active option, the list is a Radix Popover. A hidden
  input submits the chosen value.
- Slider is a native range input; keyboard steps, Home/End and touch come from the browser.
  `valueText` names each value (`aria-valuetext`), so a slider over scale indexes reads "8px".
- ColorField pairs the browser's colour picker (named by the required `pickerLabel`) with a hex
  text field that FormField labels. `onValueChange` only ever receives a valid `#rrggbb`.
- Choice lists (Select, RadioGroup, Combobox) take `options: { value, label, disabled? }[]`, which is
  serialisable, so a generated UI can fill them.
- Error messages come before hints in `aria-describedby`, and carry an icon so colour is not the
  only signal. They are not live regions: they are read when the control gets focus.
- Tabs and Tooltip use Radix (keyboard model, focus handling, positioning). Tooltips render into
  the nearest ThemeRoot's portal container, so they keep its theme. Tabs are compound
  (`Tabs` > `TabList` + `Tab`, `TabPanel`); only the root's props are in the schema registry.
- Alerts are not live regions unless `live` is set (`polite` → `role="status"`, `assertive` →
  `role="alert"`), so alerts present on page load are not announced.
- Breadcrumb takes serialisable `items`, plus an optional `linkComponent` for router links.
- Dialog, DropdownMenu and Toast use Radix and render into the nearest ThemeRoot's portal
  container. Dialog takes `title` (its accessible name, level via `headingAs`, default `h2`), an
  optional `description`, a required `closeLabel`, a `trigger` and a `footer`. The close button is
  last in the DOM, so focus starts in the content; `DialogClose` makes a footer button close it.
  An `alertdialog` variant (no close on outside click) is not in v1.
- DropdownMenu takes serialisable `items` (`{ value, label, href?, tone?, disabled? }` or
  `{ type: 'separator' }`) and calls `onSelect(value)`; `href` items are links, with an optional
  `linkComponent`. It is not modal: the page is not hidden from assistive technology or
  scroll-locked, as in the WAI-ARIA menu button pattern.
- Toasts come from `useToast()` (or `<Toast>`) inside one `ToastProvider`, which requires `label`,
  `regionLabel` and `closeLabel`. They are announced without moving focus, F8 focuses them, and the
  timer pauses on hover, focus and when the window is in the background. `persistent` keeps a
  toast until closed; an action needs `actionAltText`, because a toast is never the only way to
  do something.
- Accordion uses Radix and is compound (`Accordion` > `AccordionItem`, only the root's props in
  the registry). `headingAs` on the root is required and applies to every item's title; each
  title is a heading with the button inside.
- Table takes serialisable `columns` (`{ key, header, align?, sortable?, rowHeader? }`) and `rows`
  (records of strings and numbers), plus `renderCell` for app content such as Links or Badges.
  Its `caption` is required (it can be visually hidden). Sorting is natural (numbers by value,
  text with numeric collation), keeps empty values last and can be controlled. The scroll area
  is a focusable region named by the caption, so wide tables scroll with the keyboard.
- Header is a `header` landmark with a name (optionally linked, with a decorative `logo`), a
  `nav` named by `navLabel` (`aria-current="page"` on the current item) and `actions`. Below 48rem
  of its own width (a container query) the links move behind a disclosure button named by
  `menuLabel`; Escape closes the panel and returns focus to the button.
- Loading buttons stay focusable (`aria-disabled` + `aria-busy`) and keep their colours, so their
  text still has to meet contrast.

### 7.4 Generative-UI readiness (no renderer in v1)

- `@ds/react/manifest` exports `componentManifest` (also `@ds/react/manifest.json`): for every
  component and compound part, its layer, description, props as JSON Schema (from Zod), allowed
  children, slots, icon props and events. `validateTree(tree)` checks a JSON UI tree against it.
- `@ds/tokens` exports `brandInputJsonSchema()` (also `brand-input.schema.json`), the described
  surface a theme generator fills in.
- `@ds/react/render` (after v1): `renderTree(tree)` and `<UiTree>` render a valid tree, resolve
  icon names from an app-provided allowlist and report events as named actions with JSON-safe
  payloads. A test chat comes later. Format, tree shape, validation and renderer:
  [MANIFEST.md](MANIFEST.md).

## 8. Quality gates (CI on every PR)

| Gate                              | Tool                                                                                                                                                                                              | Fails on                                            |
| --------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------- |
| Types                             | `tsc` across the workspace                                                                                                                                                                        | any error                                           |
| Token validation                  | `@ds/tokens` test: schema, references, contrast                                                                                                                                                   | an invalid value, a broken reference, an AA failure |
| Unit / interaction                | Vitest + Storybook play functions                                                                                                                                                                 | test failure                                        |
| **a11y**                          | Storybook Vitest addon + `addon-a11y` (axe, tags `wcag2a, wcag2aa, wcag21a, wcag21aa, wcag22aa`), `a11y.test: 'error'`, run once per **brand × mode** (Vitest projects setting Storybook globals) | any violation                                       |
| Keyboard / focus                  | play functions for interactive components (Tab order, Esc, arrow keys, focus return)                                                                                                              | test failure                                        |
| Visual regression (local, not CI) | Playwright screenshots per story × brand × mode, `pnpm test:visual`; run before opening a PR against baselines generated from `main` (not committed), updated with `--update-snapshots`           | an unapproved diff                                  |
| Lint: copy                        | `react/jsx-no-literals` in `packages/react`                                                                                                                                                       | a raw string in JSX                                 |
| Lint: tokens                      | `ds/no-raw-css-values` (eslint-config): no raw colours or lengths in `.css.ts`                                                                                                                    | a raw value                                         |
| Lint: stories                     | `check-stories.mjs` (Storybook lint): schema, registry entry, story with matching title                                                                                                           | a missing story                                     |
| Lint: stories args                | stories build controls with `controlsFromSchema` (checked); handlers use `fn()`                                                                                                                   | a missing prop                                      |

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

1. Visual regression: Playwright snapshots run locally during development, not in CI. Baselines are not
   committed (PRs show screenshot grids instead): each checkout generates them from `main`. Fonts render differently per OS, so baselines are generated in the official Playwright
   Docker image (`pnpm test:visual` wraps it) to keep diffs stable across machines.
2. Registry: private. Exact host (e.g. GitHub Packages) and the npm scope are set at M0.
3. Browser baseline: container queries + cascade layers supported (§2).
4. Stories live in `apps/storybook`.
5. Primitives get their own Storybook group.
6. Releases: Changesets with semver per package.
