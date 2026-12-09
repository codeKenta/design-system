---
'@ds/tokens': minor
---

Editable brand format for the theme editor and agents. `overrides` in a brand input is now typed
per token (every semantic token except colours and font stacks, and every component token), so
an invalid override is rejected with its exact path, and the JSON Schema lists every allowed
value. New: `EDITABLE_FIELDS` / `OVERRIDE_FIELDS` (label, description, group and control per
field: sliders on the core scale's steps, searchable dropdowns, colour, font and text),
`applyEdits(brand, edits)` (validated and resolved, or issues with paths), `getFieldValue` and
`fieldValue` (the value in effect and where it comes from). Overriding `semantic.font` is no
longer allowed: set the brand's `typography` fonts instead.
