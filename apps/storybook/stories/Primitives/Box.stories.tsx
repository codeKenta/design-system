import { Box, type BoxProps } from '@ds/react';
import { boxSchema } from '@ds/react/schemas';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { controlsFromSchema } from '../../.storybook/schema-controls';

const { args, argTypes } = controlsFromSchema(boxSchema);

const meta = {
  title: 'Components/Primitives/Box',
  component: Box,
  parameters: { docs: { description: { component: boxSchema.description ?? '' } } },
  args: {
    ...args,
    padding: 'lg',
    background: 'surfaceRaised',
    radius: 'container',
    border: 'default',
    shadow: 'raised',
    children:
      'Content inside a box. Padding, surface, corners, border and shadow all come from tokens.',
  } as Partial<BoxProps>,
  argTypes: {
    ...argTypes,
    children: {
      control: 'text',
      description: 'Content of the box.',
      table: { type: { summary: 'ReactNode' } },
    },
  },
  render: (props: BoxProps) => <Box {...props} />,
} satisfies Meta<typeof Box>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Public story: every prop is available in Controls. */
export const Default: Story = {};

/** Inverse surface: its own background and text tokens (`surfaceInverse` / `textInverse`). */
export const Inverse: Story = {
  args: { background: 'surfaceInverse', border: 'none', shadow: 'none' },
};
