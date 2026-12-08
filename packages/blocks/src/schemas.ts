import type { z } from 'zod';
import { sectionHeadingSchema } from './generic/content/SectionHeading/SectionHeading.schema';
import { richTextSchema } from './generic/content/RichText/RichText.schema';
import { heroFullSchema } from './generic/heroes/HeroFull/HeroFull.schema';
import { heroSplitSchema } from './generic/heroes/HeroSplit/HeroSplit.schema';
import { featureCardsSchema } from './generic/features/FeatureCards/FeatureCards.schema';
import { featureSplitSchema } from './generic/features/FeatureSplit/FeatureSplit.schema';
import { mediaGridSchema } from './generic/media/MediaGrid/MediaGrid.schema';

export const SUITES = ['generic'] as const;
export type Suite = (typeof SUITES)[number];

/** Groups a suite organises its blocks into. Every suite uses the same names. */
export const BLOCK_GROUPS = ['heroes', 'content', 'media', 'features'] as const;
export type BlockGroup = (typeof BLOCK_GROUPS)[number];

export interface BlockRegistration {
  suite: Suite;
  group: BlockGroup;
  schema: z.ZodObject;
}

/**
 * Every block: suite, group and props schema. The source for the manifest, Storybook controls and
 * the story check. A block is registered here as soon as it exists.
 */
export const blockSchemas = {
  HeroSplit: { suite: 'generic', group: 'heroes', schema: heroSplitSchema },
  HeroFull: { suite: 'generic', group: 'heroes', schema: heroFullSchema },
  SectionHeading: { suite: 'generic', group: 'content', schema: sectionHeadingSchema },
  RichText: { suite: 'generic', group: 'content', schema: richTextSchema },
  MediaGrid: { suite: 'generic', group: 'media', schema: mediaGridSchema },
  FeatureCards: { suite: 'generic', group: 'features', schema: featureCardsSchema },
  FeatureSplit: { suite: 'generic', group: 'features', schema: featureSplitSchema },
} as const satisfies Record<string, BlockRegistration>;

export type BlockName = keyof typeof blockSchemas;

export {
  featureCardsSchema,
  featureSplitSchema,
  heroFullSchema,
  heroSplitSchema,
  mediaGridSchema,
  richTextSchema,
  sectionHeadingSchema,
};
