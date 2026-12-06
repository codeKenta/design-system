import { Button, Inline, Stack, type ButtonProps } from '@ds/react';
import { buttonSchema } from '@ds/react/schemas';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { ArrowRight, Plus } from 'lucide-react';
import { expect, fn, userEvent, within } from 'storybook/test';
import { controlsFromSchema } from '../../.storybook/schema-controls';
import { buttonMock } from '@ds/react/mocks';

const { args, argTypes } = controlsFromSchema(buttonSchema);
const VARIANTS = ['solid', 'outline', 'ghost'] as const;
const TONES = ['primary', 'neutral', 'danger'] as const;
const iconControl = (description: string) => ({
  control: false as const,
  description,
  table: { type: { summary: 'LucideIcon' } },
});

const meta = {
  title: 'Components/Atoms/Button',
  component: Button,
  parameters: { docs: { description: { component: buttonSchema.description ?? '' } } },
  args: { ...args, children: buttonMock.children, onClick: fn() } as Partial<ButtonProps>,
  argTypes: {
    ...argTypes,
    children: {
      control: 'text',
      description: 'Button text: says what happens.',
      table: { type: { summary: 'ReactNode' } },
    },
    iconStart: iconControl('Decorative icon before the text, from lucide-react.'),
    iconEnd: iconControl('Decorative icon after the text, from lucide-react.'),
    onClick: {
      description: 'Called on click, Enter or Space. Not called while loading.',
      table: { type: { summary: '(event) => void' } },
    },
  },
  render: (props: ButtonProps) => <Button {...props} />,
} satisfies Meta<typeof Button>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Public story. Keyboard: Tab focuses the button; Enter and Space activate it. */
export const Default: Story = {
  play: async ({ args, canvasElement }) => {
    const button = within(canvasElement).getByRole('button', { name: 'Save changes' });
    await userEvent.tab();
    await expect(button).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await userEvent.keyboard(' ');
    await expect(args.onClick).toHaveBeenCalledTimes(2);
  },
};

/** Every variant and tone, each with its own colour tokens. */
export const AllVariants: Story = {
  render: (props: ButtonProps) => (
    <Stack gap="sm">
      {VARIANTS.map((variant) => (
        <Inline key={variant} gap="sm">
          {TONES.map((tone) => (
            <Button key={tone} {...props} variant={variant} tone={tone} iconStart={Plus}>
              {`${variant} ${tone}`}
            </Button>
          ))}
        </Inline>
      ))}
    </Stack>
  ),
};

/** Disabled: the disabled colour pair, in every variant. */
export const Disabled: Story = {
  render: (props: ButtonProps) => (
    <Inline gap="sm">
      {VARIANTS.map((variant) => (
        <Button key={variant} {...props} variant={variant} disabled>
          {`${variant} disabled`}
        </Button>
      ))}
    </Inline>
  ),
};

/** Loading: spinner, `aria-busy`, still focusable, clicks ignored. */
export const Loading: Story = {
  args: { loading: true, loadingLabel: buttonMock.loadingLabel, iconEnd: ArrowRight },
  play: async ({ args, canvasElement }) => {
    const button = within(canvasElement).getByRole('button');
    await userEvent.click(button);
    await expect(args.onClick).not.toHaveBeenCalled();
    await expect(button).toHaveAttribute('aria-busy', 'true');
  },
};
