import type { ComponentType } from 'react';
import {
  FeatureCards,
  FeatureSplit,
  HeroFull,
  HeroSplit,
  MediaGrid,
  RichText,
  SectionHeading,
} from '../generic';
import type { BlockName } from '../schemas';

// eslint-disable-next-line @typescript-eslint/no-explicit-any -- props are validated by schema first
export type AnyBlock = ComponentType<any>;

/** Every block's component, by manifest name. */
export const BLOCK_COMPONENTS = {
  HeroSplit,
  HeroFull,
  SectionHeading,
  RichText,
  MediaGrid,
  FeatureCards,
  FeatureSplit,
} satisfies Record<BlockName, AnyBlock>;

/** Blocks with links, which take a router `linkComponent`. */
export const LINK_BLOCKS: ReadonlySet<BlockName> = new Set<BlockName>([
  'HeroSplit',
  'HeroFull',
  'FeatureCards',
  'FeatureSplit',
]);
