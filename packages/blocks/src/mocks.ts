import { richTextMock } from './generic/content/RichText/RichText.mock';
import { sectionHeadingMock } from './generic/content/SectionHeading/SectionHeading.mock';
import { heroFullMock } from './generic/heroes/HeroFull/HeroFull.mock';
import { heroSplitMock } from './generic/heroes/HeroSplit/HeroSplit.mock';
import { featureCardsMock } from './generic/features/FeatureCards/FeatureCards.mock';
import { featureSplitMock } from './generic/features/FeatureSplit/FeatureSplit.mock';
import { mediaGridMock } from './generic/media/MediaGrid/MediaGrid.mock';
import type { BlockName } from './schemas';

export {
  featureCardsMock,
  featureSplitMock,
  heroFullMock,
  heroSplitMock,
  mediaGridMock,
  richTextMock,
  sectionHeadingMock,
};

/**
 * Placeholder copy (and placeholder images) for every block, by name. The single source for
 * stories and for previewing a generated page layout before it has copy. Values are plain JSON.
 */
export const blockMocks = {
  HeroSplit: heroSplitMock,
  HeroFull: heroFullMock,
  SectionHeading: sectionHeadingMock,
  RichText: richTextMock,
  MediaGrid: mediaGridMock,
  FeatureCards: featureCardsMock,
  FeatureSplit: featureSplitMock,
} satisfies Record<BlockName, Readonly<Record<string, unknown>>>;
