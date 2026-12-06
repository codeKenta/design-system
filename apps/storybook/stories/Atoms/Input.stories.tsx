import { Input, Label, Stack, type InputProps } from '@ds/react';
import { inputSchema } from '@ds/react/schemas';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import { controlsFromSchema } from '../../.storybook/schema-controls';
import { inputMock } from '@ds/react/mocks';

const { args, argTypes } = controlsFromSchema(inputSchema);

const meta = {
  title: 'Components/Atoms/Input',
  component: Input,
  parameters: { docs: { description: { component: inputSchema.description ?? '' } } },
  args: {
    ...args,
    id: 'input-demo',
    type: 'email',
    autoComplete: 'email',
    placeholder: inputMock.placeholder,
    onChange: fn(),
  } as Partial<InputProps>,
  argTypes: {
    ...argTypes,
    onChange: {
      description: 'Called on every change.',
      table: { type: { summary: '(event) => void' } },
    },
  },
  render: (props: InputProps) => (
    <Stack gap="2xs">
      <Label htmlFor={props.id}>Email</Label>
      <Input {...props} />
    </Stack>
  ),
} satisfies Meta<typeof Input>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Public story. Keyboard: Tab focuses the field (focus ring); typing calls onChange. */
export const Default: Story = {
  play: async ({ args, canvasElement }) => {
    const input = within(canvasElement).getByRole('textbox', { name: 'Email' });
    await userEvent.tab();
    await expect(input).toHaveFocus();
    await userEvent.keyboard('ada@example.com');
    await expect(input).toHaveValue('ada@example.com');
    await expect(args.onChange).toHaveBeenCalled();
  },
};

/** Invalid: `aria-invalid` and the danger border. */
export const Invalid: Story = { args: { invalid: true, defaultValue: 'ada@' } };

/** Disabled and read-only: their own background colours. */
export const DisabledAndReadOnly: Story = {
  render: (props: InputProps) => (
    <Stack gap="md">
      <Stack gap="2xs">
        <Label htmlFor="input-disabled">Disabled</Label>
        <Input {...props} id="input-disabled" disabled defaultValue="ada@example.com" />
      </Stack>
      <Stack gap="2xs">
        <Label htmlFor="input-readonly">Read-only</Label>
        <Input {...props} id="input-readonly" readOnly defaultValue="ada@example.com" />
      </Stack>
    </Stack>
  ),
};
