# Theme editor

`apps/theme-editor` is where people and agents create a theme, verify it and export its CSS. It is
a Next.js app (App Router) using `@ds/react` in the Saasy brand, with its API written in Hono and
mounted at `/api`, and themes stored in SQLite.

Run it with `pnpm editor` (http://localhost:3100) after building the packages
(`pnpm turbo run build --filter=@ds/theme-editor^...`).

## What is stored

A theme is a **brand input** (`BrandInput` from `@ds/tokens`): seeds, fonts, design choices and
overrides. The CSS is never stored; it is generated on request, so it cannot drift from what was
edited. Every change is validated, resolved (so it must pass every contrast pair) and kept as a
new **version** with its author (`person` or `agent`) and a message. Going back to an earlier
version adds a version; history is never rewritten.

A theme's id is its brand name (a lower-case identifier, used in `data-ds-brand`), so it cannot be
renamed. Two editors cannot overwrite each other unseen: every change names the version it was
made on (`baseVersion`), and a change on an outdated version is refused with `409 conflict`.

The database is one file: `apps/theme-editor/.data/themes.db` (gitignored), or the path in
`THEME_EDITOR_DB`. It uses Node's built-in `node:sqlite`, so there is nothing to install.

## Editing a theme

A theme's page (`/themes/:id`) puts every field of `EDITABLE_FIELDS` beside a live preview. Each
field gets the control its metadata names:

| Control | Fields                                      | Built with                                           |
| ------- | ------------------------------------------- | ---------------------------------------------------- |
| colour  | seeds                                       | `ColorField`                                         |
| slider  | sizes, spacing, radii, weights, durations…  | `Slider` over the core scale's steps (no free value) |
| select  | type scale, density, shape, easing…         | `Combobox`, searchable                               |
| font    | font stacks (brand fonts, text style fonts) | font picker: `Combobox` of Fontsource fonts          |
| text    | shadows                                     | `Input`                                              |

Fields are grouped as in `EDITABLE_FIELDS` (Colours, Typography, …, Components / Button), and
**Find a setting** searches names, groups and descriptions. An unset override shows the value the
brand's choices give it (and the semantic token a component token follows); a value between two
steps is placed on the nearest one and snaps when the slider moves.

Changes are a **draft in the browser**: each one goes through `applyEdits` at once, so the preview
shows the resolved theme and a field shows its error as you type. While any change does not
resolve, Save is off and the preview keeps the last theme that did. **Save version** sends the
draft as one `PATCH` (one version); **Discard** drops it, and each field can undo its change or,
for optional fields, go back to the default. Leaving the page with unsaved changes asks first.

### Fonts

Font fields pick from [Fontsource](https://fontsource.org), about 2,150 open-source fonts with
Latin glyphs. Each name in the list is drawn in its own font; its file loads from the jsDelivr CDN
only when it scrolls into view. Picking a font writes a stack with fallbacks: the brand's sans,
serif and mono fields fall back to their own generic family (`"Playfair Display", Georgia,
serif`), a text style's font to that of the font's kind. **Edit as text** edits the stack itself,
for system fonts such as Georgia or a hand-made stack; a stack that starts with a font Fontsource
lacks shows that font's name in the picker.

The list is a snapshot in `src/fonts/fontsource.json` (one font per line), so the editor works
offline and its tests are stable. Refresh it with `pnpm --filter @ds/theme-editor fonts:update`.

The preview loads every Fontsource font the theme uses, at the weights it uses, from the CDN. The
CSS export never loads fonts on its own: its header names the Fontsource packages to install
(`npm install @fontsource-variable/inter …`), and `?fonts=cdn` (**Download CSS with fonts**) adds
`@font-face` rules that load them from the CDN instead.

The **preview** renders mock block pages (`src/editor/previewPages.ts`: landing page, article,
features) with each block's placeholder copy, in a `ThemeRoot` given the draft theme, in light or
dark mode. Downloads give the saved version.

## API

All bodies are JSON. Errors are `{ error, message, issues: [{ path, message }] }`, with paths into
the brand input (e.g. `overrides.component.button.radius`), so a model can correct its request.

| Request                           | Body / query                                | Does                                                |
| --------------------------------- | ------------------------------------------- | --------------------------------------------------- |
| `GET /api`                        |                                             | Lists the endpoints                                 |
| `GET /api/fields`                 |                                             | Every editable field and its control (sliders etc.) |
| `GET /api/fonts`                  | `?q=`, `?category=`                         | Fontsource fonts for font fields                    |
| `GET /api/presets`                |                                             | The shipped brands a theme can start from           |
| `GET /api/themes`                 |                                             | Lists themes, last changed first                    |
| `POST /api/themes`                | `{ name, from }` or `{ brand }`             | Creates a theme (copy of a preset, or a full brand) |
| `GET /api/themes/:id`             |                                             | The theme at its current version                    |
| `PATCH /api/themes/:id`           | `{ baseVersion, edits: [{ path, value }] }` | Applies edits (`value: null` clears an override)    |
| `PUT /api/themes/:id`             | `{ baseVersion, brand }`                    | Replaces the whole brand                            |
| `DELETE /api/themes/:id`          |                                             | Deletes the theme and its history                   |
| `GET /api/themes/:id/versions`    |                                             | History, newest first                               |
| `GET /api/themes/:id/versions/:n` |                                             | The brand at version `n`                            |
| `POST /api/themes/:id/revert`     | `{ baseVersion, version }`                  | New version with the brand of `version`             |
| `GET /api/themes/:id/css`         | `?version=n`, `?download=1`, `?fonts=cdn`   | The theme's CSS, as a file with `download`          |

Changes also take `author` (`person` or `agent`, default `person`) and `message`. Edits use the
paths in `EDITABLE_FIELDS` (see [ARCHITECTURE.md §4.3.1](ARCHITECTURE.md#431-editable-fields)).

```sh
curl -X PATCH localhost:3100/api/themes/acme -H 'Content-Type: application/json' -d '{
  "baseVersion": 1,
  "author": "agent",
  "message": "Teal, softer cards",
  "edits": [
    { "path": "seeds.primary", "value": "#0f766e" },
    { "path": "overrides.semantic.radius.container", "value": "0.5rem" }
  ]
}'
```

## Not yet

- Colours stay seed-only: no per-token colour edits yet.
- Sign-in: anyone who can reach the app can change themes. It comes with the chat's RAG step.
