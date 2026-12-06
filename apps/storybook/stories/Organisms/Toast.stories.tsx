import { Button, Toast, ToastProvider, useToast, type ToastProps } from '@ds/react';
import { toastSchema } from '@ds/react/schemas';
import type { Decorator, Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';
import { controlsFromSchema } from '../../.storybook/schema-controls';
import { toastMock } from '@ds/react/mocks';

const { args, argTypes } = controlsFromSchema(toastSchema);

/** Shows a toast with the story's args, the way apps do: `toast()` from `useToast()`. */
function ShowToast(props: ToastProps) {
  const { toast } = useToast();
  return <Button onClick={() => toast(props)}>Save changes</Button>;
}

/** Toasts need a provider; apps place one near the root, inside the ThemeRoot (if any). */
const withProvider: Decorator = (Story) => (
  <ToastProvider label="Notification" regionLabel="Notifications ({hotkey})" closeLabel="Close">
    <Story />
  </ToastProvider>
);

const meta = {
  title: 'Components/Organisms/Toast',
  component: Toast,
  parameters: { docs: { description: { component: toastSchema.description ?? '' } } },
  args: {
    ...args,
    tone: 'success',
    title: toastMock.title,
    description: toastMock.description,
  } as Partial<ToastProps>,
  argTypes: {
    ...argTypes,
    onAction: {
      description:
        'Called when the action is pressed; the toast then closes. Needs the action labels.',
      table: { type: { summary: '() => void' } },
    },
    onOpenChange: {
      description: 'Called when it opens or closes (controlled use with `open`).',
      table: { type: { summary: '(open: boolean) => void' } },
    },
  },
  decorators: [withProvider],
  render: (props: ToastProps) => <ShowToast {...props} />,
} satisfies Meta<typeof Toast>;

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * Public story. The button shows a toast without moving focus; F8 moves focus to the toasts
 * (which pauses the timer) and Tab reaches the toast and its close button.
 */
export const Default: Story = {
  play: async ({ canvasElement }) => {
    const body = within(canvasElement.ownerDocument.body);
    const button = within(canvasElement).getByRole('button', { name: 'Save changes' });
    await userEvent.click(button);
    await expect(button).toHaveFocus();
    const close = await body.findByRole('button', { name: 'Close' });
    const region = body.getByRole('region', { name: 'Notifications (F8)' });
    await userEvent.keyboard('[F8]');
    await waitFor(() => expect(region.contains(document.activeElement)).toBe(true));
    await userEvent.tab();
    await userEvent.tab();
    await expect(close).toHaveFocus();
  },
};

/** With action: an outline neutral Button. Persistent, so it waits for the user. */
export const WithAction: Story = {
  args: {
    tone: 'neutral',
    title: 'Project archived',
    description: undefined,
    persistent: true,
    actionLabel: toastMock.actionLabel,
    actionAltText: toastMock.actionAltText,
    onAction: fn(),
  },
  render: (props: ToastProps) => <Toast {...props} defaultOpen />,
  play: async ({ canvasElement }) => {
    const body = within(canvasElement.ownerDocument.body);
    const action = await body.findByRole('button', { name: 'Undo' });
    // Visible once the entry animation has run.
    await waitFor(() => expect(action).toBeVisible());
  },
};

/** Tones: each icon in its tone's text colour on the raised surface, in every theme. */
export const Tones: Story = {
  // Toasts render into the provider's region, so a fragment is enough here.
  render: (props: ToastProps) => (
    <>
      <Toast {...props} defaultOpen persistent tone="info" title="Info" />
      <Toast {...props} defaultOpen persistent tone="success" title="Success" />
      <Toast {...props} defaultOpen persistent tone="warning" title="Warning" />
      <Toast {...props} defaultOpen persistent tone="danger" title="Danger" />
      <Toast {...props} defaultOpen persistent tone="neutral" title="Neutral" />
    </>
  ),
};
