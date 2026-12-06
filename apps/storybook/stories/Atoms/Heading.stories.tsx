import { Heading, Stack, type HeadingProps } from '@ds/react';
import { headingSchema } from '@ds/react/schemas';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { controlsFromSchema } from '../../.storybook/schema-controls';
import { headingMock } from '@ds/react/mocks';

const { args, argTypes } = controlsFromSchema(headingSchema);
const SIZES = [
  'display',
  'heading1',
  'heading2',
  'heading3',
  'heading4',
  'heading5',
  'heading6',
] as const;

const meta = {
  title: 'Components/Atoms/Heading',
  component: Heading,
  parameters: { docs: { description: { component: headingSchema.description ?? '' } } },
  args: { ...args, as: 'h2', children: headingMock.children } as Partial<HeadingProps>,
  argTypes: {
    ...argTypes,
    children: {
      control: 'text',
      description: 'Heading text.',
      table: { type: { summary: 'ReactNode' } },
    },
  },
  render: (props: HeadingProps) => <Heading {...props} />,
} satisfies Meta<typeof Heading>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Public story: every prop is available in Controls. */
export const Default: Story = {};

/** Every visual size at the same level: size is independent of the heading level. */
export const AllSizes: Story = {
  render: (props: HeadingProps) => (
    <Stack gap="sm">
      {SIZES.map((size) => (
        <Heading key={size} {...props} size={size}>{`h2 at size ${size}`}</Heading>
      ))}
    </Stack>
  ),
};
