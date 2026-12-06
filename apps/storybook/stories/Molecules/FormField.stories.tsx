import { FormField, Input, type FormFieldProps } from '@ds/react';
import { formFieldSchema } from '@ds/react/schemas';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, within } from 'storybook/test';
import { controlsFromSchema } from '../../.storybook/schema-controls';
import { formFieldMock } from '@ds/react/mocks';

const { args, argTypes } = controlsFromSchema(formFieldSchema);

const meta = {
  title: 'Components/Molecules/FormField',
  component: FormField,
  parameters: { docs: { description: { component: formFieldSchema.description ?? '' } } },
  args: {
    ...args,
    label: formFieldMock.label,
    hint: formFieldMock.hint,
    children: <Input type="email" autoComplete="email" />,
  } as Partial<FormFieldProps>,
  argTypes: {
    ...argTypes,
    children: {
      control: false,
      description: 'Exactly one control: Input, Textarea, Select or a native form element.',
      table: { type: { summary: 'ReactElement' } },
    },
  },
  render: (props: FormFieldProps) => <FormField {...props} />,
} satisfies Meta<typeof FormField>;

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * Public story. Clicking the label focuses the input; the hint is its description. Works with
 * Textarea and Select too (see their stories).
 */
export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const input = canvas.getByRole('textbox', { name: 'Email' });
    await userEvent.click(canvas.getByText('Email'));
    await expect(input).toHaveFocus();
    await expect(input).toHaveAccessibleDescription('We send the receipt here.');
  },
};

/** Error: the message (with icon) in the danger colour, and the input's danger border. */
export const WithError: Story = {
  args: {
    required: true,
    error: formFieldMock.error,
    children: <Input type="email" autoComplete="email" defaultValue="ada@" />,
  },
  play: async ({ canvasElement }) => {
    const input = within(canvasElement).getByRole('textbox', { name: 'Email' });
    await expect(input).toBeInvalid();
    await expect(input).toBeRequired();
    await expect(input).toHaveAccessibleDescription(
      'Enter an email address like name@example.com We send the receipt here.',
    );
  },
};

/** Disabled: the input's disabled colours; label and hint stay readable. */
export const Disabled: Story = {
  args: { disabled: true, children: <Input type="email" defaultValue="ada@example.com" /> },
};
