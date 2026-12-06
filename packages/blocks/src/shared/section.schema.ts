import { z } from 'zod';
import { ALIGNMENTS, SECTION_BACKGROUNDS, SECTION_SPACES, sectionDefaults } from './section.props';

export const imageSchema = z
  .object({
    src: z.string().min(1).describe('Image URL.'),
    alt: z
      .string()
      .describe(
        'What the image shows, for people who cannot see it. Use "" when it is decorative.',
      ),
  })
  .describe('An image.');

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
