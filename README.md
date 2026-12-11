# Design System

**A design system that machines can design with.** A multi-brand React design system where a
theme is data and every component is described for a model, so a person or an AI can go from
"fresh design, lots of space, bold modern typography, our brand colours" to a working, accessible,
on-brand page in minutes, with no designer handoff and no rebuild.

## Why

Building a branded product UI usually means a long chain of handoffs: a designer picks colours and
type, someone turns them into tokens, developers wire the tokens into components, someone checks
contrast and accessibility, and every new brand or redesign starts the chain again. Generative AI
can write UI code, but what it produces is usually generic, inconsistent from screen to screen, and
not accessible. It doesn't know your components, your brand or your rules.

## What it is

A design system built from the ground up for **people and AI alike**:

- **A theme is data, not code.** A brand is a small object: a few seed colours, fonts and design
  choices (density, corner shape, elevation, type scale). The system resolves it into a complete
  light and dark theme, generating colour palettes and **adjusting them until every text and
  colour pair meets WCAG AA contrast**. A generated theme is accessible by construction, not by
  review.
- **Components and blocks a model can read.** Every component and page block has one schema that
  becomes its TypeScript types, its documentation and a JSON manifest. A model gets the exact
  catalogue of what exists and which props are allowed, and the renderer validates whatever it
  produces before anything is drawn.
- **Pages from blocks.** Full-width sections (heroes, feature cards, galleries, rich text) designed
  to stack in any order. A page is a JSON list of blocks; with placeholder copy and images, a
  layout can be previewed before a word of real content exists.
- **Accessibility enforced by tooling.** WCAG 2.2 A + AA and EN 301 549: every story is tested
  with axe in every brand and mode, and the linter rejects hard-coded user-facing text.
- **Multi-brand from day one.** Four brands ship: two contrasting brands, a modern AI-SaaS brand,
  and a grayscale **wireframe** theme for trying out layouts before any design decision is made.
- **A theme editor** (`apps/theme-editor`), a web app and an API for agents:
  - create a theme from a preset and tune it field by field, previewed live on mock pages
  - colour pickers for the seeds, and sliders that snap to the design scale
  - searchable dropdowns, and a font picker over about 2,000 open-source fonts
  - every change validated and kept as a version, by a person or an agent
  - the result downloads as one CSS file

## Where it is going

1. **Generative themes:** describe a brand in words in a chat, and an agent builds the theme
   through the editor's API. The theme is contrast-checked, versioned and stays editable by hand.
2. **Generative pages:** the same agent composes pages from the block catalogue, which the renderer
   validates. When a model makes a mistake, it gets errors pointing to the exact field and can
   correct itself.
3. **The end goal, UI from your own data:** a signed-in user asks for a layout or a report, and
   the AI generates it from data that user has access to (retrieval-augmented generation). It is
   rendered in the organisation's own brand and components, and meets the accessibility bar
   without anyone having to check.

What is done, what is next and the known gaps: [docs/TODO.md](docs/TODO.md). How it is built:
[docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

## Packages

| Package             | Purpose                                                               |
| ------------------- | --------------------------------------------------------------------- |
| `@ds/tokens`        | Token schema, brand definitions, theme resolution. No React.          |
| `@ds/theme`         | vanilla-extract theme contract, theme CSS, runtime theme application. |
| `@ds/react`         | React components (Primitives, Atoms, Molecules, Organisms).           |
| `@ds/blocks`        | Page-section blocks in suites (Generic first), built on `@ds/react`.  |
| `@ds/eslint-config` | Shared lint rules, including the house rules.                         |
| `apps/storybook`    | Storybook: docs, a11y matrix, visual regression.                      |
| `apps/theme-editor` | Next.js app and API to create, verify and export themes.              |

Components and brands are also described as JSON, for generative UI and theme generators: see
[docs/MANIFEST.md](docs/MANIFEST.md). Blocks, suites and their conventions: [docs/BLOCKS.md](docs/BLOCKS.md). The theme editor and
its API: [docs/THEME-EDITOR.md](docs/THEME-EDITOR.md).

## Requirements

- Node 24 (`.nvmrc`)
- pnpm 11 (pinned in `package.json`; `corepack enable` picks it up). Stay on pnpm 11 for now:
  corepack (0.36 and older) cannot launch pnpm 12, which ships as a native binary.
- Docker, for visual regression tests only.

## Commands

| Command                                          | What it does                                                                 |
| ------------------------------------------------ | ---------------------------------------------------------------------------- |
| `pnpm install`                                   | Install dependencies                                                         |
| `pnpm storybook`                                 | Storybook on http://localhost:6006                                           |
| `pnpm editor`                                    | Theme editor on http://localhost:3100 (build the packages first)             |
| `pnpm turbo run typecheck lint test build`       | Everything CI runs                                                           |
| `pnpm test`                                      | Unit tests + every story's play function and axe check in every brand × mode |
| `pnpm test:visual`                               | Screenshot every story × brand × mode in the Playwright Docker image         |
| `pnpm --filter @ds/storybook test:visual:update` | Write local baselines (run on `main` first; see below)                       |
| `pnpm changeset`                                 | Record a version bump for a published package                                |

Storybook's first test run needs Chromium: `pnpm --filter @ds/storybook exec playwright install chromium`.

Visual baselines are not committed (`apps/storybook/visual/__snapshots__/` is gitignored), so PRs
carry no screenshot files. Each checkout keeps its own: generate them from `main` with
`test:visual:update` (after pulling, or in a new worktree before changing anything), then make your
change and run `test:visual` to see what moved. Accept intended changes with `test:visual:update`.
PR descriptions show the visual changes as screenshot grids instead.

## Git hooks and CI

`pnpm install` installs git hooks ([lefthook](https://lefthook.dev), `lefthook.yml`):

- **pre-commit** (seconds): Prettier fixes and re-stages the staged files, then ESLint checks
  them with each package's config.
- **pre-push** (under a minute; about a second when nothing changed): typecheck, lint and unit
  tests for packages changed since `origin/main` and the packages that depend on them. It leaves
  out the Storybook play + a11y matrix.

Skip them once with `--no-verify`, or for a shell with `LEFTHOOK=0`. CI remains the gate and runs
everything, including the a11y matrix. It keeps Turbo's cache between runs, so tasks whose inputs
have not changed are replayed, and it skips changes that only touch `docs/` or Markdown files.

## House rules (enforced)

- All user-facing text and every `aria-label` come in via props; the linter rejects literals.
- Every component has a story; the a11y suite runs over stories (WCAG 2.2 A + AA, EN 301 549).
- Headings take an `as` prop rather than a hard-coded level.
- Components consume tokens only, never raw CSS values.
- Every component and block with text props has a `<Name>.mock.ts` with placeholder copy.
