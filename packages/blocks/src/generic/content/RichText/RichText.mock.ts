import type { RichTextProps } from './RichText';

/** Placeholder copy for each text prop. Used by stories, and to preview a generated layout before it has copy. */
export const richTextMock = {
  content: [
    {
      type: 'paragraph',
      text: 'We started in 1987 with one workbench and a simple idea: furniture should outlive the people who buy it. Everything we make can be taken apart, repaired and passed on.',
    },
    { type: 'heading', text: 'What we promise' },
    {
      type: 'list',
      items: [
        'Solid wood from certified Swedish forests',
        'Covers and cushions you can replace one by one',
        'Spare parts for at least 25 years',
      ],
    },
    {
      type: 'quote',
      text: 'A chair should get better with every year you sit in it.',
      cite: 'Greta Lind, founder',
    },
    {
      type: 'paragraph',
      text: 'Visit the workshop on the first Saturday of every month to see how it is done.',
    },
  ],
} satisfies Partial<RichTextProps>;
