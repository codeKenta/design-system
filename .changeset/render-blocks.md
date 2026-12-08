---
'@ds/blocks': minor
---

New entry `@ds/blocks/render`: pages of blocks as data, `{ blocks: [{ block, props, key? }] }`.
`validatePage` checks block names, props against each block's schema, unique keys and one h1 per
page, with paths and messages meant for a model. `renderPage` and `<BlockPage>` render a valid
page; `placeholders` fills missing copy and images from the mocks to preview a layout without
copy (`withPlaceholders`, `fillFromMock`). The manifest gains `page`: the format, rules and an
example.
