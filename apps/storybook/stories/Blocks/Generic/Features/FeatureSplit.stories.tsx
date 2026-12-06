import { FeatureSplit, type FeatureSplitProps } from '@ds/blocks/generic';
import { featureSplitMock } from '@ds/blocks/mocks';
import { featureSplitSchema } from '@ds/blocks/schemas';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, within } from 'storybook/test';
import { controlsFromSchema } from '../../../../.storybook/schema-controls';

const { args, argTypes } = controlsFromSchema(featureSplitSchema);

const meta = {
  title: 'Blocks/Generic/Features/FeatureSplit',
  component: FeatureSplit,
  tags: ['block'],
  parameters: {
    layout: 'fullscreen',
    docs: { description: { component: featureSplitSchema.description ?? '' } },
  },
  args: { ...args, ...featureSplitMock } as FeatureSplitProps,
  argTypes,
  render: (props: FeatureSplitProps) => <FeatureSplit {...props} />,
} satisfies Meta<typeof FeatureSplit>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Public story: text with a quote and a list, image at the end. */
export const Default: Story = {
  play: async ({ canvasElement }) => {
    const region = within(canvasElement).getByRole('region', { name: featureSplitMock.heading });
    await expect(within(region).getByRole('heading', { level: 3 })).toBeVisible();
    await expect(within(region).getByRole('img')).toBeVisible();
  },
};

/** Image first, square, on the subtle background: the next step in an alternating story. */
export const MediaStart: Story = {
  args: { mediaPosition: 'start', ratio: 'square', background: 'subtle' },
};

/** A short version: one paragraph, no actions. */
export const Short: Story = {
  args: {
    eyebrow: undefined,
    actions: undefined,
    ratio: 'landscape',
    body: featureSplitMock.body.slice(0, 1),
  },
};
