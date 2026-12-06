import { Alert, Stack, type AlertProps } from '@ds/react';
import { alertSchema } from '@ds/react/schemas';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import { controlsFromSchema } from '../../.storybook/schema-controls';
import { alertMock } from '@ds/react/mocks';

const { args, argTypes } = controlsFromSchema(alertSchema);

const meta = {
  title: 'Components/Molecules/Alert',
  component: Alert,
  parameters: { docs: { description: { component: alertSchema.description ?? '' } } },
  args: {
    ...args,
    title: alertMock.title,
    children: alertMock.children,
  } as Partial<AlertProps>,
  argTypes: {
    ...argTypes,
    children: {
      control: 'text',
      description: 'The message.',
      table: { type: { summary: 'ReactNode' } },
    },
    onDismiss: {
      description: 'Shows a close button; the app removes the alert. Needs `dismissLabel`.',
      table: { type: { summary: '(event) => void' } },
    },
  },
  render: (props: AlertProps) => <Alert {...props} />,
} satisfies Meta<typeof Alert>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Public story: an info alert that is on the page from the start (`live="off"`). */
export const Default: Story = {};

/** Tones: each has its own tint, border, icon and contrast-checked colours. */
export const Tones: Story = {
  render: (props: AlertProps) => (
    <Stack gap="sm">
      <Alert {...props} tone="info" title="Info" />
      <Alert {...props} tone="success" title="Success" />
      <Alert {...props} tone="warning" title="Warning" />
      <Alert {...props} tone="danger" title="Danger" />
      <Alert {...props} tone="neutral" title="Neutral" />
    </Stack>
  ),
};

/** Dismissible: the close button (ghost IconButton on the tint). Click or Enter calls onDismiss. */
export const Dismissible: Story = {
  args: {
    tone: 'success',
    title: 'Saved',
    children: 'Your changes are saved.',
    dismissLabel: alertMock.dismissLabel,
    onDismiss: fn(),
  },
  play: async ({ args, canvasElement }) => {
    const button = within(canvasElement).getByRole('button', { name: 'Dismiss' });
    await userEvent.tab();
    await expect(button).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await expect(args.onDismiss).toHaveBeenCalledTimes(1);
  },
};
