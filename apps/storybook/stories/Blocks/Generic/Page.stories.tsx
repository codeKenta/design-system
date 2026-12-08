import {
  FeatureCards,
  FeatureSplit,
  HeroFull,
  HeroSplit,
  MediaGrid,
  RichText,
  SectionHeading,
} from '@ds/blocks/generic';
import {
  featureCardsMock,
  featureSplitMock,
  heroFullMock,
  heroSplitMock,
  mediaGridMock,
  richTextMock,
  sectionHeadingMock,
} from '@ds/blocks/mocks';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, within } from 'storybook/test';

/**
 * Generic blocks stacked into a page, all with their mock copy: the suite shares section
 * spacing, heading style, content width and image shapes, so the blocks line up.
 */
function Page() {
  return (
    <main>
      <HeroSplit {...heroSplitMock} />
      <FeatureCards {...featureCardsMock} background="subtle" />
      <FeatureSplit {...featureSplitMock} />
      <FeatureSplit
        {...featureSplitMock}
        eyebrow={undefined}
        heading="Fabrics woven to be replaced"
        body={[
          {
            type: 'paragraph',
            text: 'Our wool covers are woven in Borås and zip off for washing. When one wears out, order a new one instead of a new sofa.',
          },
        ]}
        actions={[{ label: 'Browse fabrics', href: '#fabrics' }]}
        image={{ ...featureSplitMock.image, alt: 'Rolls of green and grey wool fabric' }}
        mediaPosition="start"
        ratio="square"
        spaceBefore="none"
      />
      <SectionHeading {...sectionHeadingMock} spaceAfter="none" />
      <RichText {...richTextMock} spaceBefore="sm" />
      <MediaGrid {...mediaGridMock} background="subtle" />
      <HeroFull {...heroFullMock} headingAs="h2" overlay="scrim" height="md" />
    </main>
  );
}

const meta = {
  title: 'Blocks/Generic/Page',
  component: Page,
  tags: ['block'],
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof Page>;

export default meta;

/** One h1, then a region per titled block, in page order. */
export const Default: StoryObj<typeof meta> = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getAllByRole('heading', { level: 1 })).toHaveLength(1);
    await expect(canvas.getAllByRole('region')).toHaveLength(7);
  },
};
