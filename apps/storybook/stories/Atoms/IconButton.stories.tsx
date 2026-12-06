import { IconButton, Inline, type IconButtonProps } from '@ds/react';
import { iconButtonSchema } from '@ds/react/schemas';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { X } from 'lucide-react';
import { expect, fn, userEvent, within } from 'storybook/test';
import { controlsFromSchema } from '../../.storybook/schema-controls';
import { iconButtonMock } from '@ds/react/mocks';

const { args, argTypes } = controlsFromSchema(iconButtonSchema);
const VARIANTS = ['solid', 'outline', 'ghost'] as const;

const meta = {
  title: 'Components/Atoms/IconButton',
  component: IconButton,
  parameters: { docs: { description: { component: iconButtonSchema.description ?? '' } } },
  args: {
    ...args,
    icon: X,
    label: iconButtonMock.label,
    onClick: fn(),
  } as Partial<IconButtonProps>,
  argTypes: {
    ...argTypes,
    icon: {
      control: false,
      description: 'The icon, from lucide-react.',
      table: { type: { summary: 'LucideIcon' } },
    },
    onClick: {
      description: 'Called on click, Enter or Space.',
      table: { type: { summary: '(event) => void' } },
    },
  },
  render: (props: IconButtonProps) => <IconButton {...props} />,
} satisfies Meta<typeof IconButton>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Public story. Named by `label`; Enter activates it. */
export const Default: Story = {
  play: async ({ args, canvasElement }) => {
    await userEvent.tab();
    await expect(within(canvasElement).getByRole('button', { name: 'Close dialog' })).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await expect(args.onClick).toHaveBeenCalledOnce();
  },
};

/** Every variant in the neutral tone, plus disabled. */
export const AllVariants: Story = {
  render: (props: IconButtonProps) => (
    <Inline gap="sm">
      {VARIANTS.map((variant) => (
        <IconButton key={variant} {...props} variant={variant} label={`Close, ${variant}`} />
      ))}
      <IconButton {...props} variant="outline" disabled label="Close, disabled" />
    </Inline>
  ),
};
