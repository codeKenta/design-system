import { ColorField, FormField, type ColorFieldProps } from '@ds/react';
import { colorFieldMock } from '@ds/react/mocks';
import { colorFieldSchema } from '@ds/react/schemas';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import { controlsFromSchema } from '../../.storybook/schema-controls';

const { args, argTypes } = controlsFromSchema(colorFieldSchema);

const meta = {
  title: 'Components/Molecules/ColorField',
  component: ColorField,
  parameters: { docs: { description: { component: colorFieldSchema.description ?? '' } } },
  args: { ...args, ...colorFieldMock, onValueChange: fn() } as Partial<ColorFieldProps>,
  argTypes: {
    ...argTypes,
    onValueChange: {
      description: 'Called with a valid lower-case `#rrggbb` when the colour changes.',
      table: { type: { summary: '(value: string) => void' } },
    },
  },
  render: (props: ColorFieldProps) => (
    <FormField label="Primary colour" hint="Hex, e.g. #6d4aff">
      <ColorField {...props} />
    </FormField>
  ),
} satisfies Meta<typeof ColorField>;

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * Public story, in a FormField. Tab reaches the swatch, then the text field; typing a short hex
 * reports the full `#rrggbb`.
 */
export const Default: Story = {
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const swatch = canvas.getByLabelText('Pick a colour');
    const text = canvas.getByRole('textbox', { name: 'Primary colour' });
    await userEvent.tab();
    await expect(swatch).toHaveFocus();
    await userEvent.tab();
    await expect(text).toHaveFocus();
    await userEvent.clear(text);
    await userEvent.type(text, '#0a7');
    await expect(args.onValueChange).toHaveBeenLastCalledWith('#00aa77');
    await expect(swatch).toHaveValue('#00aa77');
  },
};

/** Text that is not a hex colour is marked invalid until it is fixed; nothing is reported. */
export const InvalidText: Story = {
  play: async ({ args, canvasElement }) => {
    const text = within(canvasElement).getByRole('textbox', { name: 'Primary colour' });
    await userEvent.clear(text);
    await userEvent.type(text, 'purple');
    await expect(text).toHaveAttribute('aria-invalid', 'true');
    await expect(args.onValueChange).not.toHaveBeenCalled();
    // Leave the field, so the screenshot shows the danger border rather than the focus ring.
    await userEvent.tab();
  },
};

/** Disabled: both the swatch and the text field. */
export const Disabled: Story = { args: { disabled: true } };
