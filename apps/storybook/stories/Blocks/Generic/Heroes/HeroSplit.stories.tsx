import { HeroSplit, type HeroSplitProps } from '@ds/blocks/generic';
import { heroSplitMock } from '@ds/blocks/mocks';
import { heroSplitSchema } from '@ds/blocks/schemas';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, within } from 'storybook/test';
import { controlsFromSchema } from '../../../../.storybook/schema-controls';

const { args, argTypes } = controlsFromSchema(heroSplitSchema);

const meta = {
  title: 'Blocks/Generic/Heroes/HeroSplit',
  component: HeroSplit,
  tags: ['block'],
  parameters: {
    layout: 'fullscreen',
    docs: { description: { component: heroSplitSchema.description ?? '' } },
  },
  args: { ...args, ...heroSplitMock } as HeroSplitProps,
  argTypes: {
    ...argTypes,
    linkComponent: {
      control: false,
      description: 'Router link component for the actions (e.g. Next.js Link); `<a>` by default.',
      table: { type: { summary: 'ComponentType' } },
    },
  },
  render: (props: HeroSplitProps) => <HeroSplit {...props} />,
} satisfies Meta<typeof HeroSplit>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Public story: an h1 with eyebrow, lead text and two link buttons, beside an arched image. */
export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const region = canvas.getByRole('region', { name: heroSplitMock.heading });
    await expect(within(region).getByRole('heading', { level: 1 })).toBeVisible();
    await expect(within(region).getAllByRole('link')).toHaveLength(2);
  },
};

/** The image on the start side; the arch turns to face the text. */
export const MediaStart: Story = { args: { mediaPosition: 'start' } };

/** A rounded portrait on a subtle band, with one action. */
export const Rounded: Story = {
  args: {
    mediaShape: 'rounded',
    background: 'subtle',
    actions: heroSplitMock.actions.slice(0, 1),
  },
};
