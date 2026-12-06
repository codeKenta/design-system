---
'@ds/blocks': minor
---

New package `@ds/blocks`: page-section blocks in suites. The Generic suite starts with HeroSplit
and HeroFull (heroes), SectionHeading and RichText (content) and MediaGrid (media). Every block
has plain-data props, a Zod schema, a mock with placeholder copy and images, and a manifest entry.
Images are responsive `<picture>`s (`srcSet`, `sizes` per block, format and art-direction
`sources`); `placeholderPicture()` provides neutral SVG placeholders.
