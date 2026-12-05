import { Box, Container, type ContainerProps } from '@ds/react';
import { containerSchema } from '@ds/react/schemas';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { controlsFromSchema } from '../../.storybook/schema-controls';
import { Placeholder } from '../../foundations/Placeholder';

const { args, argTypes } = controlsFromSchema(containerSchema);

const meta = {
  title: 'Components/Primitives/Container',
  component: Container,
  parameters: {
    layout: 'fullscreen',
    docs: { description: { component: containerSchema.description ?? '' } },
  },
  args: {
    ...args,
    size: 'sm',
    children: (
      <Placeholder grow>Content is centred, with a maximum width and side gutters.</Placeholder>
    ),
  } as Partial<ContainerProps>,
  argTypes: {
    ...argTypes,
    children: {
      control: false,
      description: 'Content to contain.',
      table: { type: { summary: 'ReactNode' } },
    },
  },
  render: (props: ContainerProps) => (
    <Box background="surfaceSunken" paddingBlock="lg">
      <Container {...props} />
    </Box>
  ),
} satisfies Meta<typeof Container>;

export default meta;

/** Public story: a small container centred on a sunken page band. */
export const Default: StoryObj<typeof meta> = {};
