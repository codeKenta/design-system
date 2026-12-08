# Manifest: components and brands as data

The design system describes itself as JSON, so tools that cannot read TypeScript can use it: a
renderer that turns a model's JSON tree into React (generative UI), and later a theme generator
that writes a brand from a prompt or a form. This page describes the format, the tree validator
and the renderer.

| What                    | Import                                                             | File                                 |
| ----------------------- | ------------------------------------------------------------------ | ------------------------------------ |
| Component manifest      | `componentManifest` from `@ds/react/manifest`                      | `@ds/react/manifest.json`            |
| UI tree validator       | `validateTree` from `@ds/react/manifest`                           |                                      |
| Renderer                | `renderTree`, `UiTree` from `@ds/react/render`                     |                                      |
| Block pages             | `renderPage`, `BlockPage`, `validatePage` from `@ds/blocks/render` | See docs/BLOCKS.md                   |
| Placeholder copy        | `componentMocks` from `@ds/react/mocks`                            |                                      |
| Brand input JSON Schema | `brandInputJsonSchema()` from `@ds/tokens`                         | `@ds/tokens/brand-input.schema.json` |

The manifest entry imports Zod; the main `@ds/react` entry stays free of it.

## Component manifest

```ts
{
  manifestVersion: 1,
  package: '@ds/react',
  components: {
    Card: {
      name: 'Card',
      layer: 'molecules',
      description: 'A surface that groups related content, …',
      props: { type: 'object', properties: { … }, required: [ … ] }, // JSON Schema
      children: { kind: 'nodes', description: 'The body.', allowed: 'any', text: true },
      slots: { footer: { description: '…', allowed: ['Button', 'IconButton', 'Link', 'Inline'], text: false, required: false } },
      icons: {},
      events: {},
      inTree: true,
    },
    …
  },
}
```

- **Entries:** every component in the schema registry, plus the parts of compound components
  (TabList, Tab, TabPanel, AccordionItem, DialogClose). Parts carry `partOf` and are only valid
  where a parent's `allowed` list names them; `allowed: 'any'` never includes parts.
- **`props`:** the JSON Schema of the serialisable props, generated from the same Zod schema as
  the TypeScript types and Storybook controls (input side: props with defaults are optional).
  Every prop has a description.
- **`children`:** `none`; `text` (plain strings, e.g. a Button label); or `nodes`, with the
  components `allowed`, whether `text` may be mixed in, and optional `min` / `max`.
- **`slots`:** props that take components, such as Card `footer` or Dialog `trigger`, with the
  same rules as `children` and whether they are `required`.
- **`icons`:** props that take a lucide-react icon. In a tree they are a PascalCase icon name such
  as `"Search"`; the renderer resolves the name to the component.
- **`events`:** callback props (`onSelect`, `onValueChange`, …) with their arguments. In a tree, a
  node's `actions` maps them to action names (see below).
- **`inTree: false`:** the component cannot be placed in a tree. Toast is shown with `useToast()`
  inside the `requires`d ToastProvider, so a renderer exposes it as an action.

Props that are neither serialisable nor described here (`className`, `ref`, `linkComponent`,
`renderCell`, ThemeRoot's `theme` object) are for app code only.

The composition data (children, slots, icons, events) lives in
`packages/react/src/manifest/composition.ts`. It is typed against the schema registry, so a
component without an entry, or an `allowed` list naming an unknown component, fails to compile.

## UI trees

A tree is plain JSON:

```json
{
  "component": "Card",
  "props": { "title": "Sign up", "headingAs": "h2" },
  "children": [
    {
      "component": "FormField",
      "props": { "label": "Email" },
      "children": [{ "component": "Input", "props": { "type": "email" } }]
    }
  ],
  "slots": {
    "footer": [
      {
        "component": "Button",
        "props": { "iconEnd": "ArrowRight" },
        "children": ["Create account"]
      }
    ]
  }
}
```

`validateTree(tree)` returns `{ valid, issues }`, with a path and a message per problem:

```ts
validateTree({ component: 'Button', props: { variant: 'huge' }, children: ['Go'] });
// { valid: false, issues: [{ path: '$.props.variant', message: 'Invalid option: expected one of "solid"|"outline"|"ghost"' }] }
```

It checks, at every level:

- the component exists, may be placed in a tree, and is allowed where it is;
- props match the schema exactly: unknown props (including handlers and `style`) are errors;
- icon props are icon names, and required icons are present;
- children and slots follow the manifest: kinds, allowed components, text, counts, required
  slots, no unknown slots;
- actions name events the component has, and action names are well formed;
- the tree is at most 64 levels deep.

The issue messages are written so they can be returned to a model to fix its own output.
Validation does not check that an icon name exists, or relations between props (e.g. a Tab's
`value` matching a TabPanel).

## Renderer

```tsx
import { UiTree } from '@ds/react/render';
import { ArrowRight, Search } from 'lucide-react';

<UiTree
  tree={treeFromModel}
  icons={{ ArrowRight, Search }}
  onAction={({ action, payload }) => handle(action, payload)}
  onInvalid={(issues) => askModelToFix(issues)}
  fallback={<p>…</p>}
/>;
```

- `renderTree(tree, options)` returns `{ element, issues }`; `UiTree` wraps it as a component.
  Nothing renders unless the whole tree is valid.
- **Icons:** `icons` maps lucide names to components. Pass only the icons a tree may use (an
  allowlist that keeps bundles small), or all of them with `import { icons } from 'lucide-react'`.
  A name not in the map is an issue.
- **Actions:** when an event with an action fires, `onAction` receives `{ action, event,
component, path, payload }`. The payload is JSON-safe, never a DOM event: `{ value }` for text
  inputs and selects, `{ checked, value }` for checkboxes, radios and switches, the chosen value
  for `onValueChange` and `onSelect`, a boolean for `onOpenChange`, `{ key, direction }` for
  `onSortChange`, and nothing for clicks and dismissals.
- Where the manifest allows exactly one element (a Dialog `trigger`, the FormField control, a
  Tooltip or DropdownMenu trigger), the renderer passes that element on its own.
- The renderer holds no state: form controls are uncontrolled, and the app keeps what the actions
  report. Select, RadioGroup and Tabs take a `defaultValue`; Input, Textarea, Checkbox and Switch
  have no value props in their schemas yet, so a tree cannot prefill them.
- Storybook's **Renderer/UiTree** story is a playground: edit the `tree` control and watch the
  Actions panel.

## Placeholder copy (mocks)

`componentMocks` from `@ds/react/mocks` maps each component with text props to placeholder copy
for every one of them, as plain JSON (each also exported on its own, e.g. `buttonMock`). A model
can lay out a page before it writes copy: fill each node's missing text props, and text
`children`, from its mock before rendering.

```ts
import { componentMocks } from '@ds/react/mocks';

componentMocks.Card; // { title: 'Team plan', description: 'For up to 20 people', children: '…' }
```

Mocks also hold the copy for states a component may not show by default (`error`, a Toast's
`actionLabel`, a Table's `emptyMessage`), so fill only the props the node uses or requires.

## Brand input JSON Schema

`brandInputJsonSchema()` (and `brand-input.schema.json`) describe `BrandInput`: seed colours,
fonts, type scale, shape, density, elevation and optional token overrides. Every field has a
description. A generator writes a `BrandInput`; `resolveTheme` turns it into a complete,
contrast-checked light and dark theme, and `injectTheme` applies it without a build. A generator
never writes CSS: font stacks are validated so they cannot end a CSS value.

## Not built yet

- A test chat that asks a model for trees, validates them, sends issues back and renders them.
- The theme generator UI.
