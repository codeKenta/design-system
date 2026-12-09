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

## API

All bodies are JSON. Errors are `{ error, message, issues: [{ path, message }] }`, with paths into
the brand input (e.g. `overrides.component.button.radius`), so a model can correct its request.

| Request                           | Body / query                                | Does                                                |
| --------------------------------- | ------------------------------------------- | --------------------------------------------------- |
| `GET /api`                        |                                             | Lists the endpoints                                 |
| `GET /api/fields`                 |                                             | Every editable field and its control (sliders etc.) |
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
| `GET /api/themes/:id/css`         | `?version=n`, `?download=1`                 | The theme's CSS, as a file with `download`          |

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

- Editor controls and a live preview with mock pages (part 4), and the font picker (part 5).
- Sign-in: anyone who can reach the app can change themes. It comes with the chat's RAG step.
