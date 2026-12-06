import { Label, Stack, Textarea, type TextareaProps } from '@ds/react';
import { textareaSchema } from '@ds/react/schemas';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import { controlsFromSchema } from '../../.storybook/schema-controls';
import { textareaMock } from '@ds/react/mocks';

const { args, argTypes } = controlsFromSchema(textareaSchema);

const meta = {
  title: 'Components/Atoms/Textarea',
  component: Textarea,
  parameters: { docs: { description: { component: textareaSchema.description ?? '' } } },
  args: {
    ...args,
    id: 'textarea-demo',
    placeholder: textareaMock.placeholder,
    onChange: fn(),
  } as Partial<TextareaProps>,
  argTypes: {
    ...argTypes,
    onChange: {
      description: 'Called on every change.',
      table: { type: { summary: '(event) => void' } },
    },
  },
  render: (props: TextareaProps) => (
    <Stack gap="2xs">
      <Label htmlFor={props.id}>Message</Label>
      <Textarea {...props} />
    </Stack>
  ),
} satisfies Meta<typeof Textarea>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Public story. Enter adds a new line instead of submitting. */
export const Default: Story = {
  play: async ({ args, canvasElement }) => {
    const textarea = within(canvasElement).getByRole('textbox', { name: 'Message' });
    await userEvent.click(textarea);
    await userEvent.keyboard('Hello{Enter}there');
    await expect(textarea).toHaveValue('Hello\nthere');
    await expect(args.onChange).toHaveBeenCalled();
  },
};

/** Invalid: `aria-invalid` and the danger border. */
export const Invalid: Story = { args: { invalid: true } };
