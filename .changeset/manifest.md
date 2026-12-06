---
'@ds/react': minor
'@ds/tokens': minor
---

Manifest (M6). `@ds/react/manifest` exports `componentManifest` (also `@ds/react/manifest.json`):
every component and compound part with its layer, description, props as JSON Schema, allowed
children, slots, icon props and events. `validateTree(tree)` checks a JSON UI tree against it and
returns issues with paths. `@ds/tokens` describes every `BrandInput` field and exports
`brandInputJsonSchema()` (also `@ds/tokens/brand-input.schema.json`) for theme generators. The
Tabs and Accordion part schemas now have descriptions.
