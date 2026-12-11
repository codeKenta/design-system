# To do

Where the project stands and what comes next. The goal behind the order is in the
[README](../README.md#where-it-is-going); how things are built is in
[ARCHITECTURE.md](ARCHITECTURE.md).

## Done

- **v1 design system** (ARCHITECTURE.md §10, M0–M6): tokens and theme resolution with contrast
  checks, theme CSS and runtime themes, primitives, atoms, molecules and organisms, and the JSON
  manifest.
- **Renderer:** `@ds/react/render` turns a model's JSON tree of components into React.
- **Blocks:** `@ds/blocks` with the Generic suite (heroes, content, media, features), placeholder
  mocks, and `@ds/blocks/render` for JSON pages of blocks ([BLOCKS.md](BLOCKS.md)).
- **Brands:** fjord, ember, saasy (AI-SaaS) and wireframe (grayscale, for layout testing).
- **Theme editor** ([THEME-EDITOR.md](THEME-EDITOR.md)):
  - editable brand fields and typed per-token overrides
  - Next.js app with a Hono API, SQLite storage, versions and CSS export
  - controls for every field, with a live block-page preview
  - field controls in `@ds/react`: Slider, ColorField and Combobox
- **Tooling:** accessibility matrix over every story × brand × mode, local visual regression, git
  hooks, cached CI.

## In progress

- [ ] Theme editor font picker (Fontsource): PR #29.

## Next

- [ ] **Generative themes:** a chat where an agent creates and edits themes from a prompt
      ("fresh design, lots of space, bold modern typography, brand colours X Y Z") through the
      theme API.
- [ ] **Generative pages:** the agent composes pages from the block catalogue and corrects itself
      from the renderer's validation errors.
- [ ] **UI from your own data (RAG):** a signed-in user has the AI generate layouts and reports
      from data they have access to.

## Known gaps

- [ ] Input, Textarea, Checkbox and Switch schemas have no value props, so a JSON tree cannot
      prefill them.
- [ ] Colour fine-tuning in the editor: colours are seed-only for now. Options: contrast-checked
      per-token colour overrides, or picking palette steps.
- [ ] Sign-in for the theme editor: anyone who can reach it can change themes. Planned together
      with the RAG step.
- [ ] Load a theme from the editor into Storybook's theme toolbar.
- [ ] Fonts load only the Latin subset and normal style; italics are synthesised by the browser.
- [ ] More block suites beyond Generic.
- [ ] Release v1 to the private registry: changesets are pending.
