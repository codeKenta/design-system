import type { DropdownMenuProps } from './DropdownMenu';

/** Placeholder copy for each text prop. Used by stories, and to preview a generated layout before it has copy. */
export const dropdownMenuMock = {
  items: [
    {
      value: 'rename',
      label: 'Rename',
    },
    {
      value: 'duplicate',
      label: 'Duplicate',
    },
    {
      value: 'move',
      label: 'Move to folder',
      disabled: true,
    },
    {
      value: 'history',
      label: 'Version history',
      href: '#history',
    },
    {
      type: 'separator',
    },
    {
      value: 'delete',
      label: 'Delete',
      tone: 'danger',
    },
  ],
} satisfies Partial<DropdownMenuProps>;
