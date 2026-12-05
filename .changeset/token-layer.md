---
'@ds/tokens': minor
'@ds/theme': patch
---

Token layer (M1): token schema with allowed value sets, OKLCH palettes from brand seeds, `resolveTheme` (brand input → accessible light + dark theme), `validateTheme` (shape, allowed values, typed references, WCAG contrast), `themeToCss`, and the Fjord and Ember brands. `@ds/theme` now re-exports the theme attributes and selector from `@ds/tokens`.
