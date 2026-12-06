import { RichText, type RichTextProps } from '@ds/blocks/generic';
import { richTextMock } from '@ds/blocks/mocks';
import { richTextSchema } from '@ds/blocks/schemas';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, within } from 'storybook/test';
import { controlsFromSchema } from '../../../../.storybook/schema-controls';

const { args, argTypes } = controlsFromSchema(richTextSchema);

const meta = {
  title: 'Blocks/Generic/Content/RichText',
  component: RichText,
  tags: ['block'],
  parameters: {
    layout: 'fullscreen',
    docs: { description: { component: richTextSchema.description ?? '' } },
  },
  args: { ...args, ...richTextMock } as RichTextProps,
  argTypes,
  render: (props: RichTextProps) => <RichText {...props} />,
} satisfies Meta<typeof RichText>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Public story: paragraphs, a subheading, a list and a quote in a reading column. */
export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('heading', { level: 2, name: 'What we promise' })).toBeVisible();
    await expect(canvas.getAllByRole('listitem')).toHaveLength(3);
  },
};

/** A column centred on the page. */
export const Centered: Story = { args: { align: 'center' } };
