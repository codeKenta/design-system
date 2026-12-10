---
'@ds/react': minor
---

Add three field controls for the theme editor and other forms: `Slider` (a native range input with `valueText` for named steps), `ColorField` (colour swatch plus hex text field; `onValueChange` only reports valid `#rrggbb`) and `Combobox` (a searchable list following the WAI-ARIA combobox pattern, with `renderOption` for custom option content). All three work inside `FormField`, have schemas, mocks and manifest entries, and can be placed by the renderer.
