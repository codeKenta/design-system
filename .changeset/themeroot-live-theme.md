---
'@ds/react': patch
---

`ThemeRoot` now follows changes to its `theme` prop. Its runtime stylesheet was a hoisted `<style href precedence>`, which React keeps at its first content for an href, so a theme edited under the same name (the theme editor's live preview) never updated. The stylesheet is now a plain `<style>` inside the root; it still declares the layer order, so its place in the body does not matter.
