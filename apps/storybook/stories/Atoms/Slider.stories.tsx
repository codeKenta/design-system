import { FormField, Slider, type SliderProps } from '@ds/react';
import { sliderMock } from '@ds/react/mocks';
import { sliderSchema } from '@ds/react/schemas';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fireEvent, fn, userEvent, within } from 'storybook/test';
import { controlsFromSchema } from '../../.storybook/schema-controls';

const { args, argTypes } = controlsFromSchema(sliderSchema);

const RADIUS_STEPS = ['0', '2px', '4px', '6px', '8px', '12px', '16px', 'full'];

const meta = {
  title: 'Components/Atoms/Slider',
  component: Slider,
  parameters: { docs: { description: { component: sliderSchema.description ?? '' } } },
  args: { ...args, ...sliderMock, onValueChange: fn() } as Partial<SliderProps>,
  argTypes: {
    ...argTypes,
    onValueChange: {
      description: 'Called with the new value while the slider moves.',
      table: { type: { summary: '(value: number) => void' } },
    },
  },
  render: (props: SliderProps) => (
    <FormField label="Volume" hint="Arrow keys move one step">
      <Slider {...props} />
    </FormField>
  ),
} satisfies Meta<typeof Slider>;

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * Public story, in a FormField. Tab focuses it; a change calls onValueChange with a number. (The
 * arrow keys, Home and End are the browser's own range input, so they are not re-tested here.)
 */
export const Default: Story = {
  play: async ({ args, canvasElement }) => {
    const slider = within(canvasElement).getByRole('slider', { name: 'Volume' });
    await userEvent.tab();
    await expect(slider).toHaveFocus();
    await fireEvent.change(slider, { target: { value: '45' } });
    await expect(slider).toHaveValue('45');
    await expect(args.onValueChange).toHaveBeenLastCalledWith(45);
    await fireEvent.change(slider, { target: { value: '40' } });
  },
};

/**
 * Stepping through a scale: the slider moves over indexes and `valueText` names each step, so
 * screen readers hear "8px", not "4". This is how the theme editor snaps tokens to the scale.
 */
export const Steps: Story = {
  args: { min: 0, max: RADIUS_STEPS.length - 1, step: 1, defaultValue: 4 },
  render: (props: SliderProps) => (
    <FormField label="Corner radius">
      <Slider {...props} valueText={(i) => RADIUS_STEPS[i] ?? ''} />
    </FormField>
  ),
  play: async ({ canvasElement }) => {
    const slider = within(canvasElement).getByRole('slider', { name: 'Corner radius' });
    await expect(slider).toHaveAttribute('aria-valuetext', '8px');
    await fireEvent.change(slider, { target: { value: String(RADIUS_STEPS.length - 1) } });
    await expect(slider).toHaveAttribute('aria-valuetext', 'full');
    await fireEvent.change(slider, { target: { value: '4' } });
    await expect(slider).toHaveAttribute('aria-valuetext', '8px');
  },
};

/** Invalid: the danger thumb. */
export const Invalid: Story = { args: { invalid: true } };

/** Disabled: muted track and thumb, value text in the disabled colour. */
export const Disabled: Story = { args: { disabled: true } };
