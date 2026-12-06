import { placeholderPicture, placeholderSrcSet } from '../../../placeholders';
import type { HeroFullProps } from './HeroFull';

/** Placeholder copy for each text prop. Used by stories, and to preview a generated layout before it has copy. */
export const heroFullMock = {
  eyebrow: 'Winter sale',
  heading: 'Make room for slow mornings',
  text: 'Up to 30% off sofas, armchairs and rugs until the end of January.',
  actions: [
    { label: 'Shop the sale', href: '#sale' },
    { label: 'Find a store', href: '#stores' },
  ],
  // Art direction: a portrait crop on phones, a wide crop from the `md` breakpoint up.
  image: {
    ...placeholderPicture('portrait', 1),
    sources: [{ minWidth: 'md', srcSet: placeholderSrcSet('wide', 1) }],
    alt: '',
  },
} satisfies Partial<HeroFullProps>;
