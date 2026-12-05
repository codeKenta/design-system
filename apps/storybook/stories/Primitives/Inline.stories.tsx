import { Inline, type InlineProps } from '@ds/react';
import { inlineSchema } from '@ds/react/schemas';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { controlsFromSchema } from '../../.storybook/schema-controls';
import { items } from '../../foundations/Placeholder';

const { args, argTypes } = controlsFromSchema(inlineSchema);

const meta = {
  title: 'Components/Primitives/Inline',
  component: Inline,
  parameters: { docs: { description: { component: inlineSchema.description ?? '' } } },
  args: { ...args, children: items(6, 'In a row') } as Partial<InlineProps>,
  argTypes: {
    ...argTypes,
    children: {
      control: false,
      description: 'Items to arrange.',
      table: { type: { summary: 'ReactNode' } },
    },
  },
  render: (props: InlineProps) => <Inline {...props} />,
} satisfies Meta<typeof Inline>;

export default meta;

/** Public story: every prop is available in Controls. */
export const Default: StoryObj<typeof meta> = {};
