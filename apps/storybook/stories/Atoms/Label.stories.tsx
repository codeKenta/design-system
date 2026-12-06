import { Input, Label, Stack, type LabelProps } from '@ds/react';
import { labelSchema } from '@ds/react/schemas';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { controlsFromSchema } from '../../.storybook/schema-controls';
import { labelMock } from '@ds/react/mocks';

const { args, argTypes } = controlsFromSchema(labelSchema);

const meta = {
  title: 'Components/Atoms/Label',
  component: Label,
  parameters: { docs: { description: { component: labelSchema.description ?? '' } } },
  args: { ...args, htmlFor: 'label-demo', children: labelMock.children } as Partial<LabelProps>,
  argTypes: {
    ...argTypes,
    children: {
      control: 'text',
      description: 'Label text.',
      table: { type: { summary: 'ReactNode' } },
    },
  },
  render: (props: LabelProps) => (
    <Stack gap="2xs">
      <Label {...props} />
      <Input id="label-demo" autoComplete="name" required={props.required ?? false} />
    </Stack>
  ),
} satisfies Meta<typeof Label>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Public story: a label pointing at an input. */
export const Default: Story = {};

/** Required marker, in the danger text colour. Hidden from screen readers; the input says "required". */
export const Required: Story = { args: { required: true } };
