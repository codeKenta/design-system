---
'@ds/react': minor
---

Renderer: `@ds/react/render` exports `renderTree(tree, options)` and `<UiTree>`, which render a
UI tree after validating it against the manifest. Icon names resolve from an `icons` map the app
provides. Trees can now map events to action names with a node's `actions`; `validateTree` checks
them, and the renderer calls `onAction` with a JSON-safe payload.
