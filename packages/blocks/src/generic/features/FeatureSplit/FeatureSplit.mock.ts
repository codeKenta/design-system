import { placeholderPicture } from '../../../placeholders';
import type { FeatureSplitProps } from './FeatureSplit';

/** Placeholder copy for each text prop. Used by stories, and to preview a generated layout before it has copy. */
export const featureSplitMock = {
  eyebrow: 'The workshop',
  heading: 'Made by hand in Småland',
  body: [
    {
      type: 'paragraph',
      text: 'Twelve carpenters build every chair from start to finish, so each one carries the mark of the person who made it.',
    },
    {
      type: 'quote',
      text: 'A chair should outlive the person who bought it.',
      cite: 'Erik Holm, master carpenter',
    },
    { type: 'heading', text: 'What that means for you' },
    {
      type: 'list',
      items: [
        'Joints that stay tight for decades',
        'Parts we can replace',
        'A name inside every seat',
      ],
    },
  ],
  actions: [{ label: 'Meet the makers', href: '#makers' }],
  image: {
    ...placeholderPicture('portrait', 1),
    alt: 'A carpenter shaping a chair back at a workbench',
  },
} satisfies Partial<FeatureSplitProps>;
