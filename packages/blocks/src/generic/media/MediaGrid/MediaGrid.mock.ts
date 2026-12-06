import { placeholderImage } from '../../../placeholders';
import type { MediaGridProps } from './MediaGrid';

/** Placeholder copy for each text prop. Used by stories, and to preview a generated layout before it has copy. */
export const mediaGridMock = {
  heading: 'From the workshop',
  rows: [
    {
      ratio: 'portrait',
      images: [
        {
          src: placeholderImage('portrait', 0),
          alt: 'A carpenter planing an oak board',
          caption: 'Planing the seat',
        },
        {
          src: placeholderImage('portrait', 1),
          alt: 'Chair legs drying on a rack',
          caption: 'Oiled legs drying',
        },
        {
          src: placeholderImage('portrait', 2),
          alt: 'Wool fabric samples in grey and green',
          caption: 'Our wool covers',
        },
      ],
    },
    {
      ratio: 'wide',
      images: [
        {
          src: placeholderImage('wide', 0),
          alt: 'The workshop floor with finished chairs in rows',
        },
      ],
    },
  ],
} satisfies Partial<MediaGridProps>;
