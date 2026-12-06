import { placeholderPicture } from '../../../placeholders';
import type { MediaGridProps } from './MediaGrid';

/** Placeholder copy for each text prop. Used by stories, and to preview a generated layout before it has copy. */
export const mediaGridMock = {
  heading: 'From the workshop',
  rows: [
    {
      ratio: 'portrait',
      images: [
        {
          ...placeholderPicture('portrait', 0),
          alt: 'A carpenter planing an oak board',
          caption: 'Planing the seat',
        },
        {
          ...placeholderPicture('portrait', 1),
          alt: 'Chair legs drying on a rack',
          caption: 'Oiled legs drying',
        },
        {
          ...placeholderPicture('portrait', 2),
          alt: 'Wool fabric samples in grey and green',
          caption: 'Our wool covers',
        },
      ],
    },
    {
      ratio: 'wide',
      images: [
        {
          ...placeholderPicture('wide', 0),
          alt: 'The workshop floor with finished chairs in rows',
        },
      ],
    },
  ],
} satisfies Partial<MediaGridProps>;
