import { FeatureCards, type FeatureCardsProps } from '@ds/blocks/generic';
import { featureCardsMock } from '@ds/blocks/mocks';
import { placeholderPicture } from '@ds/blocks/placeholders';
import { featureCardsSchema } from '@ds/blocks/schemas';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, within } from 'storybook/test';
import { controlsFromSchema } from '../../../../.storybook/schema-controls';

const { args, argTypes } = controlsFromSchema(featureCardsSchema);

const meta = {
  title: 'Blocks/Generic/Features/FeatureCards',
  component: FeatureCards,
  tags: ['block'],
  parameters: {
    layout: 'fullscreen',
    docs: { description: { component: featureCardsSchema.description ?? '' } },
  },
  args: { ...args, ...featureCardsMock } as FeatureCardsProps,
  argTypes,
  render: (props: FeatureCardsProps) => <FeatureCards {...props} />,
} satisfies Meta<typeof FeatureCards>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Public story: three linked cards under a heading, with one call to action. */
export const Default: Story = {
  play: async ({ canvasElement }) => {
    const region = within(canvasElement).getByRole('region', { name: featureCardsMock.heading });
    await expect(within(region).getAllByRole('heading', { level: 3 })).toHaveLength(3);
    // Each card is reached with one Tab stop: its title link.
    await userEvent.tab();
    await expect(within(region).getAllByRole('link')[0]).toHaveFocus();
  },
};

const fourCards = [
  ...featureCardsMock.cards,
  {
    heading: 'Delivered assembled',
    text: 'We carry it in, unwrap it and take the packaging back with us.',
    href: '#delivery',
    image: { ...placeholderPicture('square', 0), alt: 'A sofa being carried through a doorway' },
  },
];

/** Four per row, centred heading, landscape images. */
export const FourColumns: Story = {
  args: { cards: fourCards, columns: 4, align: 'center', ratio: 'landscape', actions: undefined },
};

/** Without images or links: a list of selling points. */
export const TextOnly: Story = {
  args: {
    heading: 'Included with every order',
    eyebrow: undefined,
    intro: undefined,
    background: 'subtle',
    actions: undefined,
    cards: featureCardsMock.cards.map(({ heading, text }) => ({ heading, text })),
  },
};
