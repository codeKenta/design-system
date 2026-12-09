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

| Group      | For                                              | Generic blocks                 |
| ---------- | ------------------------------------------------ | ------------------------------ |
| `heroes`   | The opening of a page or a major section         | `HeroSplit`, `HeroFull`        |
| `content`  | Headings and running text                        | `SectionHeading`, `RichText`   |
| `media`    | Images and galleries                             | `MediaGrid`                    |
| `features` | Offers, benefits, cards and alternating sections | `FeatureCards`, `FeatureSplit` |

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

- **Plain-data props.** Text, links (`{ label, href }`), pictures (see below) and options; no
  `children` or React nodes. A model or a CMS can fill any block, and the manifest describes all
  of it. Router links come in through `linkComponent`.
- **Sections.** Blocks in the page flow take `spaceBefore`, `spaceAfter` (`none`–`lg`, sized by
  the suite), `background` (`default` or `subtle`) and an anchor `id`. Set `spaceAfter: "none"`
  and `spaceBefore: "none"` or `"sm"` to join a heading to the block after it.
- **Headings.** Heroes default to `h1` (`h2` further down the page); section blocks default to
  `h2`. A block with a heading is a `<section>` named by it, so it is a region landmark.
  Headings inside a block (card titles, subheadings in a FeatureSplit `body`) are one level
  below the block's heading, so the page outline stays intact whatever `headingAs` is.
- **Linked cards.** A FeatureCards card with `href` is one link: the title is the link text, and
  the link's hit area is stretched over the whole card, so the image and text are clickable
  without being read out as part of the link. The focus ring outlines the whole card.
- **Rich text.** RichText and FeatureSplit share the `content` format: paragraphs, subheadings,
  lists and quotes as plain data (`RichTextContent`).
- **Pictures.** Every image is a responsive `<picture>`, described as data:

  ```ts
  image: {
    src: '/chair-960.jpg',                                   // fallback
    srcSet: '/chair-480.jpg 480w, /chair-960.jpg 960w, /chair-1920.jpg 1920w',
    width: 960, height: 960,                                 // intrinsic size: no layout shift
    alt: 'An oak lounge chair',                              // or '' when decorative
    sources: [
      { type: 'image/avif', srcSet: '/chair-480.avif 480w, /chair-960.avif 960w' },
      { minWidth: 'md', srcSet: '/chair-wide-1280.jpg 1280w, /chair-wide-2560.jpg 2560w' },
    ],
  }
  ```

  `sources` offer other formats (`type`) or other crops from a breakpoint up (`minWidth`: `sm`,
  `md`, `lg` or `xl`, the token breakpoints); the block orders them widest first, as the browser
  takes the first match. Each block sets `sizes` from its layout (in `suite.ts`), so the browser
  picks the right file; `image.sizes` overrides it. Heroes load their picture straight away with
  high priority; other blocks load lazily.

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

`@ds/blocks/placeholders` makes neutral SVG placeholders as data URLs, in `square`, `portrait`,
`landscape` or `wide`: `placeholderPicture(ratio, variant)` returns a whole responsive picture
(fallback, a 480/960/1920 `srcSet` and intrinsic size; add `alt`), `placeholderSrcSet()` a
`srcSet` for sources, and `placeholderImage()` a single file. They ship with the package: tests
and previews work without fetching an image.

### Photos instead of placeholders

Previews can show real photos in place of the SVGs: `setPlaceholderResolver(resolve)` makes every
block picture pass placeholder images (recognised by `parsePlaceholder`; real images are never
touched) through `resolve({ ratio, variant, width, height, alt })`, once per `srcSet` candidate,
so each width gets its own URL. `setPlaceholderResolver(undefined)` goes back to the SVGs. It is
one setting per page, read when blocks render: set it on the client, not during server rendering.

Storybook uses it to show photos in every brand except wireframe, which keeps the SVGs so
layouts can be judged before any design decisions. The photos are picked by hand per brand
(fjord: Nordic interiors and fjords, ember: woodworking and warm craft, saasy: modern desks and
tech) from [Lorem Picsum](https://picsum.photos) and stored in `apps/storybook/public/photos/`
(credits in its README); the list per brand is in `apps/storybook/.storybook/photo-placeholders.ts`.
They are local files, so the visual and a11y tests show them too without using the network.

## Manifest

`blockManifest` (`@ds/blocks/manifest`, also `manifest.json`) lists every block with its suite,
group, description and props as JSON Schema, plus `page`: the page format, its rules and an
example, ready to put in a model prompt.

## Pages and the renderer

A page is data: blocks stacked top to bottom.

```json
{
  "blocks": [
    {
      "block": "HeroSplit",
      "props": {
        "heading": "Furniture made to last",
        "image": { "src": "/hero.jpg", "alt": "An oak chair" }
      }
    },
    {
      "block": "FeatureCards",
      "props": { "columns": 4, "cards": [{ "heading": "Solid wood" }] },
      "key": "why"
    }
  ]
}
```

`@ds/blocks/render` validates and renders it:

```tsx
import { BlockPage } from '@ds/blocks/render';

<main>
  <BlockPage
    page={pageFromModel}
    linkComponent={Link}
    onInvalid={sendIssuesBack}
    fallback={<Spinner />}
  />
</main>;
```

- `validatePage(page)` returns `{ valid, issues }`, each issue with a path and a message meant to
  go back to a model: `$.blocks[1].block: Unknown block "Carousel". Use one of: HeroSplit, …`.
  It checks block names, each block's props against its schema (unknown props are errors), unique
  `key`s and **one `h1` per page**: a second hero at the default `h1` gets
  `Set "headingAs": "h2"`.
- `renderPage(page, options)` returns `{ element, issues, page }`; `BlockPage` wraps it as a
  component. Nothing renders unless the whole page is valid. `linkComponent` goes to every block
  with links. The page renders as a fragment: wrap it in your `<main>`.
- **Placeholders.** With `placeholders: true`, whatever a block leaves out is filled from its
  mock before validation (`withPlaceholders(page)`), so a layout without copy previews as a
  complete page: `{ "block": "FeatureSplit" }` shows the mock as is, and
  `{ "block": "FeatureCards", "props": { "cards": [{}, {}, {}, {}] } }` shows four mock cards.
  Given values always win; array items take the mock's items in turn (rich-text items by `type`).
  Try it in Storybook under _Renderer/BlockPage_.

## Testing

- Unit tests render every block from its mock (roles, heading levels, links, images).
- Storybook runs play and axe tests for every block story in every brand and mode.
- `render.test.tsx` covers page validation, placeholders and rendering.
- Visual tests take two full-page screenshots of each block story, 1280 px wide and 390 px
  narrow, so both layouts are covered. Block stories are also captured in the `wireframe` theme
  (light), the theme for trying out layouts: pick it in the Storybook brand toolbar.
