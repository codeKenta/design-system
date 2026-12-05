import { RadioGroup, type RadioGroupProps } from '@ds/react';
import { radioGroupSchema } from '@ds/react/schemas';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import { controlsFromSchema } from '../../.storybook/schema-controls';

const { args, argTypes } = controlsFromSchema(radioGroupSchema);

const meta = {
  title: 'Components/Molecules/RadioGroup',
  component: RadioGroup,
  parameters: { docs: { description: { component: radioGroupSchema.description ?? '' } } },
  args: {
    ...args,
    legend: 'Delivery',
    name: 'delivery',
    hint: 'Express orders placed before 14:00 arrive tomorrow.',
    options: [
      { value: 'standard', label: 'Standard delivery' },
      { value: 'express', label: 'Express delivery' },
      { value: 'pickup', label: 'Pick up in store' },
    ],
    onValueChange: fn(),
  } as Partial<RadioGroupProps>,
  argTypes: {
    ...argTypes,
    onValueChange: {
      description: 'Called with the newly chosen value.',
      table: { type: { summary: '(value: string, event) => void' } },
    },
  },
  render: (props: RadioGroupProps) => <RadioGroup {...props} />,
} satisfies Meta<typeof RadioGroup>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Public story. Keyboard: Tab enters the group; arrow keys move and choose. */
export const Default: Story = {
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('radiogroup', { name: 'Delivery' })).toHaveAccessibleDescription(
      'Express orders placed before 14:00 arrive tomorrow.',
    );
    await userEvent.tab();
    await userEvent.keyboard(' ');
    await expect(canvas.getByRole('radio', { name: 'Standard delivery' })).toBeChecked();
    await userEvent.keyboard('{ArrowDown}');
    await expect(canvas.getByRole('radio', { name: 'Express delivery' })).toBeChecked();
    await expect(args.onValueChange).toHaveBeenLastCalledWith('express', expect.anything());
  },
};

/** Error: the message and the radios' danger borders; the group is marked invalid. */
export const WithError: Story = {
  args: { required: true, error: 'Choose how you want your order delivered' },
};

/** Disabled: every option in its disabled colours. */
export const Disabled: Story = { args: { disabled: true, defaultValue: 'standard' } };
