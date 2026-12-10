import { Combobox, FormField, type ComboboxProps } from '@ds/react';
import { comboboxMock } from '@ds/react/mocks';
import { comboboxSchema } from '@ds/react/schemas';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import { controlsFromSchema } from '../../.storybook/schema-controls';

const { args, argTypes } = controlsFromSchema(comboboxSchema);

const meta = {
  title: 'Components/Molecules/Combobox',
  component: Combobox,
  parameters: { docs: { description: { component: comboboxSchema.description ?? '' } } },
  args: { ...args, ...comboboxMock, name: 'font', onValueChange: fn() } as Partial<ComboboxProps>,
  argTypes: {
    ...argTypes,
    onValueChange: {
      description: 'Called with the value of the chosen option.',
      table: { type: { summary: '(value: string) => void' } },
    },
  },
  render: (props: ComboboxProps) => (
    <FormField label="Heading font">
      <Combobox {...props} />
    </FormField>
  ),
} satisfies Meta<typeof Combobox>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Public story, closed, with a choice made. */
export const Default: Story = { args: { defaultValue: 'geist' } };

/**
 * Open and filtered: typing "mono" leaves two options, the arrow keys move the active option and
 * Enter chooses it. The list stays open in the screenshot with the second option active.
 */
export const Searching: Story = {
  play: async ({ args, canvasElement }) => {
    const input = within(canvasElement).getByRole('combobox', { name: 'Heading font' });
    await userEvent.click(input);
    await userEvent.type(input, 'mono');
    const body = within(canvasElement.ownerDocument.body);
    await expect(body.getAllByRole('option')).toHaveLength(2);
    await userEvent.keyboard('{ArrowDown}{Enter}');
    await expect(args.onValueChange).toHaveBeenCalledWith('jetbrains-mono');
    await expect(input).toHaveValue('JetBrains Mono');
    await userEvent.keyboard('{ArrowDown}');
    await expect(body.getByRole('option', { selected: true })).toHaveTextContent('JetBrains Mono');
  },
};

/** Nothing matches: the empty message, which cannot be chosen. */
export const NoMatches: Story = {
  play: async ({ canvasElement }) => {
    const input = within(canvasElement).getByRole('combobox', { name: 'Heading font' });
    await userEvent.type(input, 'zzz');
    await expect(within(canvasElement.ownerDocument.body).getByRole('option')).toHaveTextContent(
      'No fonts match',
    );
  },
};

/** Invalid: the danger border. */
export const Invalid: Story = { args: { invalid: true } };

/** Disabled: no list opens. */
export const Disabled: Story = { args: { disabled: true, defaultValue: 'inter' } };
