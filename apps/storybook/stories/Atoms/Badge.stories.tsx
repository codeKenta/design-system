import { Badge, Inline, Stack, type BadgeProps } from '@ds/react';
import { badgeSchema } from '@ds/react/schemas';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { controlsFromSchema } from '../../.storybook/schema-controls';
import { badgeMock } from '@ds/react/mocks';

const { args, argTypes } = controlsFromSchema(badgeSchema);
const TONES = ['neutral', 'primary', 'accent', 'success', 'warning', 'danger', 'info'] as const;
const VARIANTS = ['subtle', 'solid'] as const;

const meta = {
  title: 'Components/Atoms/Badge',
  component: Badge,
  parameters: { docs: { description: { component: badgeSchema.description ?? '' } } },
  args: { ...args, children: badgeMock.children } as Partial<BadgeProps>,
  argTypes: {
    ...argTypes,
    children: {
      control: 'text',
      description: 'Label text; must state the meaning.',
      table: { type: { summary: 'ReactNode' } },
    },
  },
  render: (props: BadgeProps) => <Badge {...props} />,
} satisfies Meta<typeof Badge>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Public story: every prop is available in Controls. */
export const Default: Story = {};

/** Every tone in both variants: each pair (tint + text, fill + on-fill) has its own tokens. */
export const AllTones: Story = {
  render: (props: BadgeProps) => (
    <Stack gap="sm">
      {VARIANTS.map((variant) => (
        <Inline key={variant} gap="xs">
          {TONES.map((tone) => (
            <Badge
              key={tone}
              {...props}
              tone={tone}
              variant={variant}
            >{`${tone} ${variant}`}</Badge>
          ))}
        </Inline>
      ))}
    </Stack>
  ),
};
