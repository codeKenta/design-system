import { z } from 'zod';
import {
  ALIGNMENTS,
  PICTURE_BREAKPOINTS,
  PICTURE_TYPES,
  SECTION_BACKGROUNDS,
  SECTION_SPACES,
  sectionDefaults,
} from './section.props';

const srcSet = z
  .string()
  .min(1)
  .describe('Candidate files with their widths, e.g. "a-640.jpg 640w, a-1280.jpg 1280w".');

export const pictureSourceSchema = z.object({
  srcSet,
  type: z
    .enum(PICTURE_TYPES)
    .optional()
    .describe('Format of the files (e.g. `image/avif`), so browsers that cannot show it skip it.'),
  minWidth: z
    .enum(PICTURE_BREAKPOINTS)
    .optional()
    .describe('Use this source from this breakpoint up: a different crop for wider screens.'),
  sizes: z.string().optional().describe("Display width hint; defaults to the picture's `sizes`."),
});

export const pictureSchema = z
  .object({
    src: z.string().min(1).describe('Fallback image URL.'),
    alt: z
      .string()
      .describe(
        'What the image shows, for people who cannot see it. Use "" when it is decorative.',
      ),
    srcSet: srcSet.optional(),
    sizes: z
      .string()
      .optional()
      .describe('Display width hint. Each block sets one that fits its layout; override rarely.'),
    width: z.number().int().positive().optional().describe('Intrinsic width of `src`, in pixels.'),
    height: z
      .number()
      .int()
      .positive()
      .optional()
      .describe('Intrinsic height of `src`, in pixels.'),
    sources: z
      .array(pictureSourceSchema)
      .optional()
      .describe(
        'Alternative formats or crops, tried before the fallback (wider breakpoints first).',
      ),
  })
  .describe('A responsive picture: fallback `src`, optional `srcSet` and `<source>`s.');

export const actionSchema = z.object({
  label: z.string().min(1).describe('Link text: says where it goes, e.g. "See pricing".'),
  href: z.string().min(1).describe('Link target.'),
});

export const actionsSchema = z
  .array(actionSchema)
  .max(2)
  .optional()
  .describe('Up to two calls to action, shown as buttons. The first is the primary one.');

export const alignSchema = z.enum(ALIGNMENTS);

/** Props every block that sits in the page flow shares: spacing, background and anchor id. */
export const sectionShape = {
  spaceBefore: z
    .enum(SECTION_SPACES)
    .default(sectionDefaults.spaceBefore)
    .describe('Space above the content. Use `none` to join a block to the one before it.'),
  spaceAfter: z
    .enum(SECTION_SPACES)
    .default(sectionDefaults.spaceAfter)
    .describe('Space below the content. Use `none` to join a block to the one after it.'),
  background: z
    .enum(SECTION_BACKGROUNDS)
    .default(sectionDefaults.background)
    .describe('`default`: the page colour. `subtle`: a recessed band that sets a block apart.'),
  id: z.string().optional().describe('Anchor id, so in-page links can jump to the block.'),
};
