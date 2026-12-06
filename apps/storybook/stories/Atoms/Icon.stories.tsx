import { Icon, Inline, type IconProps } from '@ds/react';
import { iconSchema } from '@ds/react/schemas';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Search } from 'lucide-react';
import { controlsFromSchema } from '../../.storybook/schema-controls';
import { iconMock } from '@ds/react/mocks';

const { args, argTypes } = controlsFromSchema(iconSchema);
const TONES = [
  'default',
  'muted',
  'primary',
  'accent',
  'success',
  'warning',
  'danger',
  'info',
] as const;

const meta = {
  title: 'Components/Atoms/Icon',
  component: Icon,
  parameters: { docs: { description: { component: iconSchema.description ?? '' } } },
  args: { ...args, icon: Search, size: 'lg', label: iconMock.label } as Partial<IconProps>,
  argTypes: {
    ...argTypes,
    icon: {
      control: false,
      description:
        "The icon, imported from lucide-react, e.g. `import { Search } from 'lucide-react'`.",
      table: { type: { summary: 'LucideIcon' } },
    },
  },
  render: (props: IconProps) => <Icon {...props} />,
} satisfies Meta<typeof Icon>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Public story: a labelled icon (role img). Remove the label to make it decorative. */
export const Default: Story = {};

/** Every tone, each with its own colour token. */
export const AllTones: Story = {
  render: (props: IconProps) => (
    <Inline gap="md">
      {TONES.map((tone) => (
        <Icon key={tone} {...props} tone={tone} label={`Search, ${tone}`} />
      ))}
    </Inline>
  ),
};
