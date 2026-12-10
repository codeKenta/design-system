import type { ComponentName } from '../schemas';
import type { Composition, EventSpec, SlotSpec } from './types';

/** Parts of compound components. They are only valid where a parent's `allowed` names them. */
export const PART_PARENTS = {
  TabList: 'Tabs',
  Tab: 'Tabs',
  TabPanel: 'Tabs',
  AccordionItem: 'Accordion',
  DialogClose: 'Dialog',
} as const;

export type PartName = keyof typeof PART_PARENTS;
export type ManifestName = ComponentName | PartName;

type Spec = Composition<ManifestName>;

const anyNodes = (description: string): Spec['children'] => ({
  kind: 'nodes',
  description,
  allowed: 'any',
  text: true,
});
const text = (description: string): Spec['children'] => ({ kind: 'text', description });
const none: Spec['children'] = { kind: 'none' };

const TRIGGERS = ['Button', 'IconButton'] as const satisfies readonly ManifestName[];
const CONTROLS = [
  'Input',
  'Textarea',
  'Select',
  'Combobox',
  'ColorField',
  'Slider',
] as const satisfies readonly ManifestName[];

const onClick: EventSpec = {
  description: 'Called when it is activated.',
  args: 'event: MouseEvent',
};
const onChange: EventSpec = {
  description: 'Called when the value changes (native change event).',
  args: 'event: ChangeEvent',
};
const onOpenChange: EventSpec = {
  description: 'Called when it opens or closes.',
  args: 'open: boolean',
};

const triggerSlot = (description: string, required: boolean): SlotSpec<ManifestName> => ({
  description,
  allowed: TRIGGERS,
  text: false,
  required,
  max: 1,
});

/**
 * What each component accepts besides its serialisable props: children, slots, icons and events.
 * Typed against the schema registry, so adding a component without an entry fails to compile.
 */
export const COMPOSITION = {
  // Primitives
  Box: { children: anyNodes('Content of the box.') },
  Stack: { children: anyNodes('Items, stacked vertically with `gap`.') },
  Inline: { children: anyNodes('Items, in a row that wraps, with `gap`.') },
  Grid: { children: anyNodes('Grid items, placed into `columns`.') },
  Container: { children: anyNodes('Page content, centred at the chosen width.') },
  ThemeRoot: { children: anyNodes('Content rendered in the brand and mode.') },
  VisuallyHidden: { children: text('Text read by screen readers but not shown.') },

  // Atoms
  Text: {
    children: {
      kind: 'nodes',
      description: 'The text, optionally with inline links or icons.',
      allowed: ['Link', 'Icon', 'VisuallyHidden'],
      text: true,
    },
  },
  Heading: { children: text('The heading text.') },
  Link: { children: text('The link text: it should make sense on its own.') },
  Icon: {
    children: none,
    icons: { icon: { description: 'The icon to show.', required: true } },
  },
  Button: {
    children: text('The button label.'),
    icons: {
      iconStart: { description: 'Icon before the label (decorative).', required: false },
      iconEnd: { description: 'Icon after the label (decorative).', required: false },
    },
    events: { onClick },
  },
  IconButton: {
    children: none,
    icons: { icon: { description: 'The icon; `label` is its accessible name.', required: true } },
    events: { onClick },
  },
  Label: { children: text('The label text.') },
  Input: { children: none, events: { onChange } },
  Textarea: { children: none, events: { onChange } },
  Checkbox: { children: none, events: { onChange } },
  Radio: { children: none, events: { onChange } },
  Switch: { children: none, events: { onChange } },
  Badge: { children: text('The badge text: one or two words.') },
  Avatar: { children: none },
  Spinner: { children: none },
  Separator: { children: none },

  // Molecules
  FormField: {
    children: {
      kind: 'nodes',
      description: 'The one control that the label, hint and error are wired onto.',
      allowed: CONTROLS,
      text: false,
      min: 1,
      max: 1,
    },
  },
  Select: { children: none, events: { onChange } },
  Combobox: {
    children: none,
    events: {
      onValueChange: { description: 'Called with the chosen option.', args: 'value: string' },
    },
  },
  ColorField: {
    children: none,
    events: {
      onValueChange: {
        description: 'Called with a valid lower-case `#rrggbb` when the colour changes.',
        args: 'value: string',
      },
    },
  },
  Slider: {
    children: none,
    events: {
      onValueChange: {
        description: 'Called with the new value as it moves.',
        args: 'value: number',
      },
    },
  },
  RadioGroup: {
    children: none,
    events: {
      onValueChange: { description: 'Called with the chosen option.', args: 'value: string' },
    },
  },
  Card: {
    children: anyNodes('The body.'),
    slots: {
      footer: {
        description: 'Actions at the bottom, such as Buttons or Links.',
        allowed: ['Button', 'IconButton', 'Link', 'Inline'],
        text: false,
        required: false,
      },
    },
  },
  Alert: {
    children: {
      kind: 'nodes',
      description: 'The message, as text or Text and Link elements.',
      allowed: ['Text', 'Link'],
      text: true,
    },
    events: {
      onDismiss: {
        description: 'Shows a close button (needs `dismissLabel`); the app removes the alert.',
        args: 'event: MouseEvent',
      },
    },
  },
  Tooltip: {
    children: {
      kind: 'nodes',
      description: 'The trigger: one focusable element.',
      allowed: ['Button', 'IconButton', 'Link'],
      text: false,
      min: 1,
      max: 1,
    },
    events: { onOpenChange },
  },
  Tabs: {
    children: {
      kind: 'nodes',
      description: 'One TabList, then one TabPanel per Tab.',
      allowed: ['TabList', 'TabPanel'],
      text: false,
      min: 2,
    },
    events: {
      onValueChange: { description: 'Called with the newly shown tab.', args: 'value: string' },
    },
  },
  Breadcrumb: { children: none },

  // Organisms
  Dialog: {
    children: anyNodes('The body.'),
    slots: {
      trigger: triggerSlot(
        'Element that opens the dialog. Leave it out when `open` is controlled.',
        false,
      ),
      footer: {
        description: 'Actions, end-aligned. Wrap the one that cancels in DialogClose.',
        allowed: ['Button', 'DialogClose'],
        text: false,
        required: false,
      },
    },
    events: { onOpenChange },
  },
  DropdownMenu: {
    children: {
      kind: 'nodes',
      description: 'The trigger: one button that names the menu.',
      allowed: TRIGGERS,
      text: false,
      min: 1,
      max: 1,
    },
    events: {
      onSelect: {
        description: 'Called with the `value` of the chosen item.',
        args: 'value: string',
      },
      onOpenChange,
    },
  },
  Toast: {
    children: none,
    inTree: false,
    requires: 'ToastProvider',
    events: {
      onAction: {
        description: 'Called when the action button is pressed (needs the action labels).',
        args: '',
      },
      onOpenChange,
    },
  },
  Accordion: {
    children: {
      kind: 'nodes',
      description: 'The sections.',
      allowed: ['AccordionItem'],
      text: false,
      min: 1,
    },
    events: {
      onValueChange: {
        description: 'Called with the open item (`single`) or items (`multiple`).',
        args: 'value: string | string[]',
      },
    },
  },
  Table: {
    children: none,
    events: {
      onSortChange: {
        description: 'Called when a sortable heading is pressed.',
        args: "key: string, direction: 'ascending' | 'descending'",
      },
    },
  },
  Header: {
    children: none,
    slots: {
      logo: {
        description: 'Logo before the title. Decorative: the title is its text alternative.',
        allowed: ['Icon'],
        text: false,
        required: false,
        max: 1,
      },
      actions: {
        description: 'Controls at the end. They stay visible when the header is narrow.',
        allowed: ['Button', 'IconButton', 'Link', 'DropdownMenu', 'Avatar'],
        text: false,
        required: false,
      },
    },
  },

  // Parts
  TabList: {
    children: { kind: 'nodes', description: 'The tabs.', allowed: ['Tab'], text: false, min: 1 },
  },
  Tab: { children: text('The tab label.') },
  TabPanel: { children: anyNodes('Content of the panel.') },
  AccordionItem: { children: anyNodes('Content shown when the section is open.') },
  DialogClose: {
    children: {
      kind: 'nodes',
      description: 'One Button that closes the dialog.',
      allowed: ['Button'],
      text: false,
      min: 1,
      max: 1,
    },
  },
} as const satisfies Record<ManifestName, Spec>;
