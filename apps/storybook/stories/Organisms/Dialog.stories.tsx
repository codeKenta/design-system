import { Button, Dialog, DialogClose, FormField, Input, Stack, type DialogProps } from '@ds/react';
import { dialogSchema } from '@ds/react/schemas';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import { controlsFromSchema } from '../../.storybook/schema-controls';
import { dialogMock } from '@ds/react/mocks';

const { args, argTypes } = controlsFromSchema(dialogSchema);

const meta = {
  title: 'Components/Organisms/Dialog',
  component: Dialog,
  parameters: { docs: { description: { component: dialogSchema.description ?? '' } } },
  args: {
    ...args,
    title: dialogMock.title,
    description: dialogMock.description,
    closeLabel: dialogMock.closeLabel,
    trigger: <Button>Rename</Button>,
    children: (
      <FormField label="Project name">
        <Input defaultValue="Northwind" />
      </FormField>
    ),
    footer: (
      <>
        <DialogClose>
          <Button variant="outline" tone="neutral">
            Cancel
          </Button>
        </DialogClose>
        <Button>Save</Button>
      </>
    ),
  } as Partial<DialogProps>,
  argTypes: {
    ...argTypes,
    trigger: {
      control: false,
      description: 'Element that opens the dialog. Leave it out when `open` is controlled.',
      table: { type: { summary: 'ReactElement' } },
    },
    children: {
      control: false,
      description: 'The body.',
      table: { type: { summary: 'ReactNode' } },
    },
    footer: {
      control: false,
      description: 'Actions, end-aligned. Wrap the one that cancels in DialogClose.',
      table: { type: { summary: 'ReactNode' } },
    },
    onOpenChange: {
      description: 'Called when it opens or closes (controlled use with `open`).',
      table: { type: { summary: '(open: boolean) => void' } },
    },
  },
  render: (props: DialogProps) => <Dialog {...props} />,
} satisfies Meta<typeof Dialog>;

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * Public story. Keyboard: Enter opens it with focus on the first field; Tab stays inside; Escape
 * closes it and focus returns to the trigger.
 */
export const Default: Story = {
  play: async ({ canvasElement }) => {
    const trigger = within(canvasElement).getByRole('button', { name: 'Rename' });
    const body = within(canvasElement.ownerDocument.body);
    await userEvent.tab();
    await expect(trigger).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    const dialog = await body.findByRole('dialog', { name: 'Rename project' });
    await expect(dialog).toHaveAccessibleDescription(
      'The new name is shown to everyone on the team.',
    );
    await waitFor(() => expect(body.getByRole('textbox', { name: 'Project name' })).toHaveFocus());
    // Focus is trapped: Cancel, Save, Close, then back to the field.
    await userEvent.tab();
    await userEvent.tab();
    await userEvent.tab();
    await expect(body.getByRole('button', { name: 'Close' })).toHaveFocus();
    await userEvent.tab();
    await expect(body.getByRole('textbox', { name: 'Project name' })).toHaveFocus();
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(body.queryByRole('dialog')).not.toBeInTheDocument());
    await expect(trigger).toHaveFocus();
  },
};

/** Open: scrim, raised surface, modal shadow and the corner close button, in every theme. */
export const Open: Story = { args: { defaultOpen: true } };

/** Confirmation: a short decision with a danger action and no description. */
export const Confirmation: Story = {
  args: {
    defaultOpen: true,
    size: 'sm',
    title: 'Delete project?',
    children: (
      <Stack gap="sm">
        <p>Northwind and its 24 files are deleted for everyone. This cannot be undone.</p>
      </Stack>
    ),
    footer: (
      <>
        <DialogClose>
          <Button variant="outline" tone="neutral">
            Cancel
          </Button>
        </DialogClose>
        <Button tone="danger">Delete project</Button>
      </>
    ),
  },
  argTypes: { description: { control: false } },
};
