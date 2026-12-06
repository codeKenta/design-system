import { Radio, Stack, type RadioProps } from '@ds/react';
import { radioSchema } from '@ds/react/schemas';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import { controlsFromSchema } from '../../.storybook/schema-controls';
import { radioMock } from '@ds/react/mocks';

const { args, argTypes } = controlsFromSchema(radioSchema);

const meta = {
  title: 'Components/Atoms/Radio',
  component: Radio,
  parameters: { docs: { description: { component: radioSchema.description ?? '' } } },
  args: {
    ...args,
    label: radioMock.label,
    name: 'delivery',
    value: 'standard',
    onChange: fn(),
  } as Partial<RadioProps>,
  argTypes: {
    ...argTypes,
    onChange: {
      description: 'Called when this radio becomes selected.',
      table: { type: { summary: '(event) => void' } },
    },
  },
  // Radios are only meaningful in a named group; RadioGroup (a molecule) will provide this.
  render: (props: RadioProps) => (
    <fieldset style={{ border: 0, margin: 0, padding: 0 }}>
      <legend>Delivery</legend>
      <Stack gap="2xs">
        <Radio {...props} />
        <Radio {...props} label="Express delivery" value="express" defaultChecked={false} />
        <Radio {...props} label="Pick up in store" value="pickup" defaultChecked={false} />
      </Stack>
    </fieldset>
  ),
} satisfies Meta<typeof Radio>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Public story. Keyboard: Tab enters the group; arrow keys move and select. */
export const Default: Story = {
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByText('Standard delivery'));
    await expect(canvas.getByRole('radio', { name: 'Standard delivery' })).toBeChecked();
    await userEvent.keyboard('{ArrowDown}');
    await expect(canvas.getByRole('radio', { name: 'Express delivery' })).toBeChecked();
    await expect(canvas.getByRole('radio', { name: 'Express delivery' })).toHaveFocus();
    await expect(args.onChange).toHaveBeenCalledTimes(2);
  },
};

/** Selected (fill + dot), invalid (danger border) and disabled: each its own colours. */
export const States: Story = {
  render: (props: RadioProps) => (
    <Stack gap="xs">
      <Radio {...props} name="states-a" label="Selected" defaultChecked />
      <Radio {...props} name="states-b" label="Invalid" invalid />
      <Radio {...props} name="states-c" label="Disabled" disabled />
      <Radio {...props} name="states-d" label="Disabled and selected" disabled defaultChecked />
    </Stack>
  ),
};
