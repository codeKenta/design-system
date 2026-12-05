import { z } from 'zod';
import {
  MENU_ALIGNS,
  MENU_ITEM_TONES,
  MENU_SIDES,
  dropdownMenuDefaults,
} from './DropdownMenu.props';

export const menuItemSchema = z.object({
  type: z.literal('item').optional().describe('Optional marker; items are the default.'),
  value: z.string().describe('Passed to `onSelect` when the item is chosen.'),
  label: z.string().describe('Visible text of the item.'),
  href: z
    .string()
    .optional()
    .describe('Makes the item a link that navigates to this address when chosen.'),
  tone: z
    .enum(MENU_ITEM_TONES)
    .optional()
    .describe('`danger` for destructive actions such as Delete. Default `neutral`.'),
  disabled: z.boolean().optional().describe('Shown but cannot be chosen; arrow keys skip it.'),
});

export const menuSeparatorSchema = z.object({
  type: z.literal('separator').describe('A line between groups of items.'),
});

export const dropdownMenuSchema = z
  .object({
    items: z
      .array(z.union([menuItemSchema, menuSeparatorSchema]))
      .min(1)
      .describe(
        'Actions in order: `{ value, label, href?, tone?, disabled? }`, or `{ type: "separator" }` between groups.',
      ),
    side: z
      .enum(MENU_SIDES)
      .default(dropdownMenuDefaults.side)
      .describe('Preferred side of the trigger. It flips when there is no room.'),
    align: z
      .enum(MENU_ALIGNS)
      .default(dropdownMenuDefaults.align)
      .describe('Alignment along that side.'),
    defaultOpen: z
      .boolean()
      .default(false)
      .describe('Open on first render (uncontrolled). Use `open` + `onOpenChange` to control it.'),
  })
  .describe(
    'A list of actions that opens from a button. Enter, Space or Down Arrow opens it and focuses the first item; arrow keys, Home, End and typing a letter move between items; Enter chooses one; Escape closes it and returns focus to the button. It is named by its trigger, so the trigger needs a visible label or `label` (IconButton).',
  );

export type MenuItem = z.input<typeof menuItemSchema>;
export type MenuSeparator = z.input<typeof menuSeparatorSchema>;
export type DropdownMenuOwnProps = z.input<typeof dropdownMenuSchema>;
