---
'@ds/blocks': minor
---

Placeholder images can be swapped for something else in previews: `setPlaceholderResolver(fn)`
makes block pictures pass placeholder SVGs (recognised by the new `parsePlaceholder`) through
`fn({ ratio, variant, width, height, alt })`, per `srcSet` candidate. Placeholder SVGs now carry a
`data-ds-placeholder` marker; they look the same.
