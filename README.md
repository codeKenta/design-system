# Design System

A token-driven, multi-brand React design system. A theme is a validated JavaScript token object
turned into CSS custom properties, with a light and a dark mode per brand. See
[docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for the plan.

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
