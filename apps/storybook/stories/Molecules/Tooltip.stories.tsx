import { Box, IconButton, Tooltip, type TooltipProps } from '@ds/react';
import { tooltipSchema } from '@ds/react/schemas';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Share2 } from 'lucide-react';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import { controlsFromSchema } from '../../.storybook/schema-controls';
import { tooltipMock } from '@ds/react/mocks';

const { args, argTypes } = controlsFromSchema(tooltipSchema);

const meta = {
  title: 'Components/Molecules/Tooltip',
  component: Tooltip,
  parameters: { docs: { description: { component: tooltipSchema.description ?? '' } } },
  args: {
    ...args,
    content: tooltipMock.content,
    children: <IconButton icon={Share2} label="Share" variant="outline" />,
  } as Partial<TooltipProps>,
  argTypes: {
    ...argTypes,
    children: {
      control: false,
      description: 'The trigger: one focusable element, such as a Button, IconButton or Link.',
      table: { type: { summary: 'ReactElement' } },
    },
    onOpenChange: {
      description: 'Called when it opens or closes (controlled use with `open`).',
      table: { type: { summary: '(open: boolean) => void' } },
    },
  },
  // Room above and below, so the tooltip fits on either side.
  render: (props: TooltipProps) => (
    <Box paddingBlock="3xl" paddingInline="2xl">
      <Tooltip {...props} />
    </Box>
  ),
} satisfies Meta<typeof Tooltip>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Public story. Keyboard: focus opens it and describes the button; Escape closes it. */
export const Default: Story = {
  play: async ({ canvasElement }) => {
    const button = within(canvasElement).getByRole('button', { name: 'Share' });
    const body = within(canvasElement.ownerDocument.body);
    await userEvent.tab();
    await expect(button).toHaveFocus();
    await waitFor(() => expect(body.getByRole('tooltip')).toBeInTheDocument());
    await expect(button).toHaveAccessibleDescription('Anyone with the link can view this page');
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(body.queryByRole('tooltip')).not.toBeInTheDocument());
    await expect(button).toHaveFocus();
  },
};

/** Open: the inverse surface and text colours, checked for contrast in every theme. */
export const Open: Story = { args: { defaultOpen: true } };
