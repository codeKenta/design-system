import { Stack, Text, type TextProps } from '@ds/react';
import { textSchema } from '@ds/react/schemas';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { controlsFromSchema } from '../../.storybook/schema-controls';

const { args, argTypes } = controlsFromSchema(textSchema);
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
  title: 'Components/Atoms/Text',
  component: Text,
  parameters: { docs: { description: { component: textSchema.description ?? '' } } },
  args: {
    ...args,
    children: 'Calm water reflects the light. Text inherits its colour unless a tone is set.',
  } as Partial<TextProps>,
  argTypes: {
    ...argTypes,
    children: {
      control: 'text',
      description: 'Text content.',
      table: { type: { summary: 'ReactNode' } },
    },
  },
  render: (props: TextProps) => <Text {...props} />,
} satisfies Meta<typeof Text>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Public story: every prop is available in Controls. */
export const Default: Story = {};

/** Every tone, each with its own colour token, so the a11y run checks each contrast pair. */
export const AllTones: Story = {
  render: (props: TextProps) => (
    <Stack gap="xs">
      {TONES.map((tone) => (
        <Text key={tone} {...props} tone={tone}>{`Tone: ${tone}`}</Text>
      ))}
    </Stack>
  ),
};
