import { z } from 'zod';
import { alignSchema, sectionShape } from '../../../shared/section.schema';
import {
  SECTION_HEADING_LEVELS,
  SECTION_HEADING_SIZES,
  sectionHeadingDefaults,
} from './SectionHeading.props';

export const sectionHeadingSchema = z
  .object({
    eyebrow: z.string().optional().describe('A few words above the heading, e.g. a category.'),
    heading: z.string().min(1).describe('The section heading.'),
    headingAs: z
      .enum(SECTION_HEADING_LEVELS)
      .default(sectionHeadingDefaults.headingAs)
      .describe('Heading level in the page outline: `h2` for a top-level section.'),
    intro: z.string().optional().describe('One or two sentences introducing the section.'),
    size: z
      .enum(SECTION_HEADING_SIZES)
      .default(sectionHeadingDefaults.size)
      .describe('`lg` opens a major section; `md` for a smaller break.'),
    align: alignSchema.default(sectionHeadingDefaults.align).describe('Text alignment.'),
    ...sectionShape,
  })
  .describe(
    'A heading, with an optional eyebrow and intro, that opens a section. Usually followed by a block with `spaceBefore: "none"`.',
  );

export type SectionHeadingOwnProps = z.input<typeof sectionHeadingSchema>;
