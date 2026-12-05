import { FormField, Select, type SelectProps } from '@ds/react';
import { selectSchema } from '@ds/react/schemas';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import { controlsFromSchema } from '../../.storybook/schema-controls';

const { args, argTypes } = controlsFromSchema(selectSchema);

const meta = {
  title: 'Components/Molecules/Select',
  component: Select,
  parameters: { docs: { description: { component: selectSchema.description ?? '' } } },
  args: {
    ...args,
    name: 'country',
    placeholder: 'Choose a country',
    options: [
      { value: 'se', label: 'Sweden' },
      { value: 'no', label: 'Norway' },
      { value: 'dk', label: 'Denmark' },
      { value: 'is', label: 'Iceland', disabled: true },
    ],
    onChange: fn(),
  } as Partial<SelectProps>,
  argTypes: {
    ...argTypes,
    onChange: {
      description: 'Called when the choice changes.',
      table: { type: { summary: '(event) => void' } },
    },
  },
  render: (props: SelectProps) => (
    <FormField label="Country">
      <Select {...props} />
    </FormField>
  ),
} satisfies Meta<typeof Select>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Public story, in a FormField. Shows the muted placeholder; Tab focuses, a choice calls onChange. */
export const Default: Story = {
  play: async ({ args, canvasElement }) => {
    const select = within(canvasElement).getByRole('combobox', { name: 'Country' });
    await userEvent.tab();
    await expect(select).toHaveFocus();
    await userEvent.selectOptions(select, 'no');
    await expect(select).toHaveValue('no');
    await expect(args.onChange).toHaveBeenCalledTimes(1);
  },
};

/** Invalid: the danger border. */
export const Invalid: Story = { args: { invalid: true, defaultValue: 'se' } };

/** Disabled: its own background, text and chevron colours. */
export const Disabled: Story = { args: { disabled: true, defaultValue: 'se' } };
