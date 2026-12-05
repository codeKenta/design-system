import { Stack, type StackProps } from '@ds/react';
import { stackSchema } from '@ds/react/schemas';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { controlsFromSchema } from '../../.storybook/schema-controls';
import { items } from '../../foundations/Placeholder';

const { args, argTypes } = controlsFromSchema(stackSchema);

const meta = {
  title: 'Components/Primitives/Stack',
  component: Stack,
  parameters: { docs: { description: { component: stackSchema.description ?? '' } } },
  args: { ...args, children: items(4, 'Arranged vertically') } as Partial<StackProps>,
  argTypes: {
    ...argTypes,
    children: {
      control: false,
      description: 'Items to arrange.',
      table: { type: { summary: 'ReactNode' } },
    },
  },
  render: (props: StackProps) => <Stack {...props} />,
} satisfies Meta<typeof Stack>;

export default meta;

/** Public story: every prop is available in Controls. */
export const Default: StoryObj<typeof meta> = {};
