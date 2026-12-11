import type { Page } from '@ds/blocks/render';

/**
 * Mock pages to judge a theme on: layouts only, with copy and images from each block's mock, so
 * every block and most of their options show up across the set.
 */
export const PREVIEW_PAGES = {
  landing: {
    label: 'Landing page',
    page: {
      blocks: [
        { block: 'HeroSplit', props: { mediaShape: 'rounded' } },
        {
          block: 'FeatureCards',
          props: { columns: 3, cards: [{}, {}, {}], background: 'subtle' },
        },
        { block: 'FeatureSplit' },
        { block: 'HeroFull', props: { headingAs: 'h2', overlay: 'scrim', height: 'md' } },
      ],
    },
  },
  article: {
    label: 'Article',
    page: {
      blocks: [
        { block: 'HeroFull', props: { height: 'md', overlay: 'scrim' } },
        { block: 'RichText' },
        { block: 'MediaGrid' },
        {
          block: 'FeatureSplit',
          props: { mediaPosition: 'start', ratio: 'square', headingAs: 'h2' },
        },
      ],
    },
  },
  features: {
    label: 'Features',
    page: {
      blocks: [
        { block: 'HeroSplit', props: { mediaPosition: 'start' } },
        { block: 'SectionHeading', props: { headingAs: 'h2' } },
        { block: 'FeatureCards', props: { columns: 4, cards: [{}, {}, {}, {}] } },
        { block: 'FeatureSplit', props: { mediaPosition: 'start', background: 'subtle' } },
      ],
    },
  },
} satisfies Record<string, { label: string; page: Page }>;

export type PreviewPageName = keyof typeof PREVIEW_PAGES;
