import { Inline, Separator, Stack, Text, type SeparatorProps } from '@ds/react';
import { separatorSchema } from '@ds/react/schemas';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { controlsFromSchema } from '../../.storybook/schema-controls';

const { args, argTypes } = controlsFromSchema(separatorSchema);

const meta = {
  title: 'Components/Atoms/Separator',
  component: Separator,
  parameters: { docs: { description: { component: separatorSchema.description ?? '' } } },
  args: args as Partial<SeparatorProps>,
  argTypes,
  render: (props: SeparatorProps) => <Separator {...props} />,
  decorators: [
    (Story) => (
      <Stack gap="md">
        <Text>Above the line</Text>
        <Story />
        <Text>Below the line</Text>
      </Stack>
    ),
  ],
} satisfies Meta<typeof Separator>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Public story: a decorative horizontal line. */
export const Default: Story = {};

/** Meaningful separator: exposed to assistive technology, stronger border colour (3:1). */
export const Meaningful: Story = { args: { decorative: false } };

/** Vertical: stretches to the height of its row. */
export const Vertical: Story = {
  args: { orientation: 'vertical' },
  decorators: [
    (Story) => (
      <Inline gap="md" align="stretch">
        <Text>Left</Text>
        <Story />
        <Text>Right</Text>
      </Inline>
    ),
  ],
};
