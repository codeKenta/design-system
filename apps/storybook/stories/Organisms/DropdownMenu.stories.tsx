import { Box, Button, DropdownMenu, type DropdownMenuProps } from '@ds/react';
import { dropdownMenuSchema } from '@ds/react/schemas';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { ChevronDown } from 'lucide-react';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';
import { controlsFromSchema } from '../../.storybook/schema-controls';

const { args, argTypes } = controlsFromSchema(dropdownMenuSchema);

const meta = {
  title: 'Components/Organisms/DropdownMenu',
  component: DropdownMenu,
  parameters: { docs: { description: { component: dropdownMenuSchema.description ?? '' } } },
  args: {
    ...args,
    items: [
      { value: 'rename', label: 'Rename' },
      { value: 'duplicate', label: 'Duplicate' },
      { value: 'move', label: 'Move to folder', disabled: true },
      { value: 'history', label: 'Version history', href: '#history' },
      { type: 'separator' },
      { value: 'delete', label: 'Delete', tone: 'danger' },
    ],
    onSelect: fn(),
    children: (
      <Button variant="outline" tone="neutral" iconEnd={ChevronDown}>
        Actions
      </Button>
    ),
  } as Partial<DropdownMenuProps>,
  argTypes: {
    ...argTypes,
    children: {
      control: false,
      description: 'The trigger: one button that names the menu.',
      table: { type: { summary: 'ReactElement' } },
    },
    onSelect: {
      description: 'Called with the `value` of the chosen item.',
      table: { type: { summary: '(value: string) => void' } },
    },
    onOpenChange: {
      description: 'Called when it opens or closes (controlled use with `open`).',
      table: { type: { summary: '(open: boolean) => void' } },
    },
    linkComponent: {
      control: false,
      description: "Link component for items with `href`, e.g. a router's Link.",
      table: { type: { summary: 'ComponentType' } },
    },
  },
  // Room below the trigger for the open menu.
  render: (props: DropdownMenuProps) => (
    <Box paddingBlock="3xl" paddingInline="2xl">
      <DropdownMenu {...props} />
    </Box>
  ),
} satisfies Meta<typeof DropdownMenu>;

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * Public story. Keyboard: Enter opens it on the first item; arrow keys skip the disabled item;
 * Enter chooses; focus returns to the trigger.
 */
export const Default: Story = {
  play: async ({ args, canvasElement }) => {
    const trigger = within(canvasElement).getByRole('button', { name: 'Actions' });
    const body = within(canvasElement.ownerDocument.body);
    await userEvent.tab();
    await expect(trigger).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await waitFor(() => expect(body.getByRole('menuitem', { name: 'Rename' })).toHaveFocus());
    await userEvent.keyboard('{ArrowDown}{ArrowDown}');
    await expect(body.getByRole('menuitem', { name: 'Version history' })).toHaveFocus();
    await userEvent.keyboard('{End}');
    await expect(body.getByRole('menuitem', { name: 'Delete' })).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await expect(args.onSelect).toHaveBeenCalledWith('delete');
    await waitFor(() => expect(body.queryByRole('menu')).not.toBeInTheDocument());
    await expect(trigger).toHaveFocus();
  },
};

/** Open, with the keyboard on the danger item: highlight, focus ring, separator and disabled. */
export const Open: Story = {
  play: async ({ canvasElement }) => {
    const body = within(canvasElement.ownerDocument.body);
    await userEvent.tab();
    await userEvent.keyboard('{Enter}');
    await waitFor(() => expect(body.getByRole('menuitem', { name: 'Rename' })).toHaveFocus());
    await userEvent.keyboard('{End}');
  },
};
