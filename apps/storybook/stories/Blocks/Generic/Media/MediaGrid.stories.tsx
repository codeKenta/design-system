import { MediaGrid, type MediaGridProps } from '@ds/blocks/generic';
import { mediaGridMock } from '@ds/blocks/mocks';
import { mediaGridSchema } from '@ds/blocks/schemas';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, within } from 'storybook/test';
import { controlsFromSchema } from '../../../../.storybook/schema-controls';

const { args, argTypes } = controlsFromSchema(mediaGridSchema);

const meta = {
  title: 'Blocks/Generic/Media/MediaGrid',
  component: MediaGrid,
  tags: ['block'],
  parameters: {
    layout: 'fullscreen',
    docs: { description: { component: mediaGridSchema.description ?? '' } },
  },
  args: { ...args, ...mediaGridMock } as MediaGridProps,
  argTypes,
  render: (props: MediaGridProps) => <MediaGrid {...props} />,
} satisfies Meta<typeof MediaGrid>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Public story: three portrait images with captions, then one wide image. */
export const Default: Story = {
  play: async ({ canvasElement }) => {
    const region = within(canvasElement).getByRole('region', { name: mediaGridMock.heading });
    await expect(within(region).getAllByRole('figure')).toHaveLength(4);
  },
};

/** Edge to edge, without a heading. */
export const FullWidth: Story = { args: { width: 'full', heading: undefined } };
