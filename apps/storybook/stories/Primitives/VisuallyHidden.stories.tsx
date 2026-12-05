import { VisuallyHidden, type VisuallyHiddenProps } from '@ds/react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, within } from 'storybook/test';

const meta = {
  title: 'Components/Primitives/VisuallyHidden',
  component: VisuallyHidden,
  parameters: {
    docs: {
      description: {
        component:
          'Hides content visually but keeps it in the accessibility tree. Use it to give icon-only controls or terse visuals a text alternative. The canvas is intentionally empty: inspect the accessibility tree or the a11y panel.',
      },
    },
  },
  args: {
    children: 'Text announced by screen readers only',
    as: 'span',
  },
  argTypes: {
    children: {
      control: 'text',
      description: 'Content announced by screen readers but not shown on screen.',
      table: { type: { summary: 'ReactNode' } },
    },
    as: {
      control: 'radio',
      options: ['span', 'div'],
      description: 'Element to render. Use `div` when wrapping block content.',
      table: { type: { summary: "'span' | 'div'" }, defaultValue: { summary: 'span' } },
    },
  },
  render: (args: VisuallyHiddenProps) => <VisuallyHidden {...args} />,
} satisfies Meta<typeof VisuallyHidden>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Public story: every prop is available in Controls. */
export const Default: Story = {
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const hidden = canvas.getByText(args.children as string);
    await expect(hidden).toBeInTheDocument();
    await expect(hidden.getBoundingClientRect().width).toBeLessThanOrEqual(1);
  },
};
