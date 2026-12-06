import { placeholderPicture } from '../../../placeholders';
import type { FeatureCardsProps } from './FeatureCards';

/** Placeholder copy for each text prop. Used by stories, and to preview a generated layout before it has copy. */
export const featureCardsMock = {
  eyebrow: 'Why choose us',
  heading: 'Built to be lived with',
  intro: 'Every piece is made to be used every day, repaired when it wears and passed on.',
  cards: [
    {
      heading: 'Solid wood throughout',
      text: 'Oak and ash from Swedish forests, oiled by hand. No veneer, no particle board.',
      href: '#wood',
      image: { ...placeholderPicture('square', 0), alt: 'Close-up of oiled oak grain' },
    },
    {
      heading: 'Covers you can wash',
      text: 'Every cushion cover zips off, and replacements are in stock for ten years.',
      href: '#covers',
      image: { ...placeholderPicture('square', 1), alt: 'A folded wool cushion cover' },
    },
    {
      heading: 'Repairs for life',
      text: 'Send us a photo of the damage and we send the part, or fix it in our workshop.',
      href: '#repairs',
      image: { ...placeholderPicture('square', 2), alt: 'A carpenter fitting a new chair leg' },
    },
  ],
  actions: [{ label: 'Read about our materials', href: '#materials' }],
} satisfies Partial<FeatureCardsProps>;
