# Blocks

Blocks are full-width page sections, made to be stacked one after another to build a page: a
hero, a section heading, running text, an image gallery. They live in `@ds/blocks` and are built
from `@ds/react` components and tokens, so they follow the brand and the colour mode like
everything else.

## Suites and groups

Blocks come in **suites**. A suite is a set of blocks designed together: they share section
spacing, heading style, content widths and image shapes, so any order of them looks deliberate.
Blocks from different suites can still be mixed; nothing prevents it.

Inside a suite, blocks are sorted into **groups**, which every suite names the same way:

| Group      | For                                              | Generic blocks               |
| ---------- | ------------------------------------------------ | ---------------------------- |
| `heroes`   | The opening of a page or a major section         | `HeroSplit`, `HeroFull`      |
| `content`  | Headings and running text                        | `SectionHeading`, `RichText` |
| `media`    | Images and galleries                             | `MediaGrid`                  |
| `features` | Offers, benefits, cards and alternating sections | next                         |

The first suite is **Generic**: neutral blocks that suit most sites. Its layouts are inspired by
the blocks of an earlier portfolio project (split and full-bleed heroes, section headings,
content and media grids).

```tsx
import { HeroSplit, RichText, SectionHeading } from '@ds/blocks/generic';
import '@ds/react/styles.css';
import '@ds/blocks/styles.css';

<main>
  <HeroSplit heading="…" image={{ src: '/chair.jpg', alt: 'An oak lounge chair' }} />
  <SectionHeading heading="…" spaceAfter="none" />
  <RichText content={[{ type: 'paragraph', text: '…' }]} spaceBefore="sm" />
</main>;
```

## Structure

```
packages/blocks/src/
  generic/                     one folder per suite; entry @ds/blocks/generic
    suite.ts                   the suite's design constants (spacing, widths, hero heights, scrim)
    shared/                    the suite's building blocks: Section, BlockHeader, BlockActions, BlockImage
    heroes/HeroSplit/
      HeroSplit.tsx            component
      HeroSplit.css.ts         styles: tokens and suite constants only
      HeroSplit.props.ts       options and defaults as constants (no Zod)
      HeroSplit.schema.ts      Zod props schema: values, defaults, descriptions
      HeroSplit.mock.ts        placeholder copy and images for every text prop
      index.ts
  shared/                      across suites: section props and schema fragments
  schemas.ts                   registry: name → { suite, group, schema } (@ds/blocks/schemas)
  mocks.ts                     registry: name → mock (@ds/blocks/mocks)
  manifest.ts                  blocks as JSON Schema (@ds/blocks/manifest, manifest.json)
  placeholders.ts              placeholderImage(ratio) (@ds/blocks/placeholders)
```

A new suite gets its own folder with a `suite.ts` and `shared/`; a new block gets a folder in its
group. The story check fails until the block has all its files, is registered, and has a story at
`Blocks/<Suite>/<Group>/<Name>` tagged `block`.

## Conventions

- **Plain-data props.** Text, links (`{ label, href }`), images (`{ src, alt }`) and options; no
  `children` or React nodes. A model or a CMS can fill any block, and the manifest describes all
  of it. Router links come in through `linkComponent`.
- **Sections.** Blocks in the page flow take `spaceBefore`, `spaceAfter` (`none`–`lg`, sized by
  the suite), `background` (`default` or `subtle`) and an anchor `id`. Set `spaceAfter: "none"`
  and `spaceBefore: "none"` or `"sm"` to join a heading to the block after it.
- **Headings.** Heroes default to `h1` (`h2` further down the page); section blocks default to
  `h2`. A block with a heading is a `<section>` named by it, so it is a region landmark.
- **Images.** `alt` describes the image, or is `""` when it is decorative (usual for a full-bleed
  hero background). Heroes load their image straight away; other blocks load lazily.
- **Text over images.** `HeroFull` puts text on a panel by default, so every colour is a checked
  pair. With `overlay: "scrim"` the image is covered by `surfaceInverse` at the suite's
  `scrimOpacity` (80%), which keeps `textInverse` at 4.5:1 over any image in every brand (unit
  tested); the focus ring switches to `textInverse` there, as `focusRing` is not checked against
  the inverse surface.
- **Responsive.** Spacing steps up at the `md` breakpoint (a media query: blocks are page-level).
  Inner layouts, such as the split hero's columns, use container queries on the content
  container, so they also work in narrower previews.

## Mocks and placeholder images

Every block has a `<Name>.mock.ts` with placeholder copy for each text prop, and placeholder
images. A mock is complete, valid props: `<HeroSplit {...heroSplitMock} />` renders. Stories use
the mocks, and a generated page can be previewed with them before it has copy. Unit tests check
that a mock covers every text prop in the block's schema and that it parses.

`placeholderImage(ratio, variant)` from `@ds/blocks/placeholders` returns a neutral SVG as a data
URL, in `square`, `portrait`, `landscape` or `wide`. It ships with the package: stories, visual
tests and previews never fetch an image.

## Manifest

`blockManifest` (`@ds/blocks/manifest`, also `manifest.json`) lists every block with its suite,
group, description and props as JSON Schema. A page is a list of `{ block, props }`. The UI tree
renderer does not place blocks yet; that is a later step.

## Testing

- Unit tests render every block from its mock (roles, heading levels, links, images).
- Storybook runs play and axe tests for every block story in every brand and mode.
- Visual tests take two full-page screenshots of each block story, 1280 px wide and 390 px
  narrow, so both layouts are covered.
