import { Grid, type GridProps } from '@ds/react';
import { gridSchema } from '@ds/react/schemas';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { controlsFromSchema } from '../../.storybook/schema-controls';
import { items } from '../../foundations/Placeholder';

const { args, argTypes } = controlsFromSchema(gridSchema);

const meta = {
  title: 'Components/Primitives/Grid',
  component: Grid,
  parameters: { docs: { description: { component: gridSchema.description ?? '' } } },
  args: { ...args, columns: { base: 1, md: 3 }, children: items(6, 'Cell') } as Partial<GridProps>,
  argTypes: {
    ...argTypes,
    children: {
      control: false,
      description: 'Items to place in the grid.',
      table: { type: { summary: 'ReactNode' } },
    },
  },
  render: (props: GridProps) => <Grid {...props} />,
} satisfies Meta<typeof Grid>;

export default meta;

/** Public story: one column on small screens, three from the `md` breakpoint. */
export const Default: StoryObj<typeof meta> = {};
