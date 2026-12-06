import { placeholderPicture } from '../../../placeholders';
import type { HeroSplitProps } from './HeroSplit';

/** Placeholder copy for each text prop. Used by stories, and to preview a generated layout before it has copy. */
export const heroSplitMock = {
  eyebrow: 'New collection',
  heading: 'Furniture made to last a lifetime',
  text: 'Solid wood, honest joinery and fabrics you can replace. Designed in Sweden, built to be repaired.',
  actions: [
    { label: 'Shop the collection', href: '#shop' },
    { label: 'Visit a store', href: '#stores' },
  ],
  image: { ...placeholderPicture('square'), alt: 'A lounge chair in oak beside a window' },
} satisfies Partial<HeroSplitProps>;
