import { SectionHeading, type SectionHeadingProps } from '@ds/blocks/generic';
import { sectionHeadingMock } from '@ds/blocks/mocks';
import { sectionHeadingSchema } from '@ds/blocks/schemas';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, within } from 'storybook/test';
import { controlsFromSchema } from '../../../../.storybook/schema-controls';

const { args, argTypes } = controlsFromSchema(sectionHeadingSchema);

const meta = {
  title: 'Blocks/Generic/Content/SectionHeading',
  component: SectionHeading,
  tags: ['block'],
  parameters: {
    layout: 'fullscreen',
    docs: { description: { component: sectionHeadingSchema.description ?? '' } },
  },
  args: { ...args, ...sectionHeadingMock } as SectionHeadingProps,
  argTypes,
  render: (props: SectionHeadingProps) => <SectionHeading {...props} />,
} satisfies Meta<typeof SectionHeading>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Public story: an h2 with eyebrow and intro, opening a section. */
export const Default: Story = {
  play: async ({ canvasElement }) => {
    const region = within(canvasElement).getByRole('region', { name: sectionHeadingMock.heading });
    await expect(within(region).getByRole('heading', { level: 2 })).toBeVisible();
  },
};

/** Centred, smaller, on a subtle band. */
export const Centered: Story = { args: { align: 'center', size: 'md', background: 'subtle' } };
