import { Checkbox, Stack, type CheckboxProps } from '@ds/react';
import { checkboxSchema } from '@ds/react/schemas';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import { controlsFromSchema } from '../../.storybook/schema-controls';
import { checkboxMock } from '@ds/react/mocks';

const { args, argTypes } = controlsFromSchema(checkboxSchema);

const meta = {
  title: 'Components/Atoms/Checkbox',
  component: Checkbox,
  parameters: { docs: { description: { component: checkboxSchema.description ?? '' } } },
  args: { ...args, label: checkboxMock.label, onChange: fn() } as Partial<CheckboxProps>,
  argTypes: {
    ...argTypes,
    onChange: {
      description: 'Called when the checked state changes.',
      table: { type: { summary: '(event) => void' } },
    },
  },
  render: (props: CheckboxProps) => <Checkbox {...props} />,
} satisfies Meta<typeof Checkbox>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Public story. Keyboard: Tab focuses the checkbox; Space toggles it. Clicking the label toggles too. */
export const Default: Story = {
  play: async ({ args, canvasElement }) => {
    const checkbox = within(canvasElement).getByRole('checkbox', {
      name: 'Email me about new features',
    });
    await userEvent.tab();
    await expect(checkbox).toHaveFocus();
    await userEvent.keyboard(' ');
    await expect(checkbox).toBeChecked();
    await userEvent.click(within(canvasElement).getByText('Email me about new features'));
    await expect(checkbox).not.toBeChecked();
    await expect(args.onChange).toHaveBeenCalledTimes(2);
  },
};

/** Checked, indeterminate (fill + marks), invalid (danger border) and disabled: each its own colours. */
export const States: Story = {
  render: (props: CheckboxProps) => (
    <Stack gap="xs">
      <Checkbox {...props} label="Checked" defaultChecked />
      <Checkbox {...props} label="Some selected (mixed)" indeterminate />
      <Checkbox {...props} label="Invalid" invalid />
      <Checkbox {...props} label="Disabled" disabled />
      <Checkbox {...props} label="Disabled and checked" disabled defaultChecked />
    </Stack>
  ),
};
