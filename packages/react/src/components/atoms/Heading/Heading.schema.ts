import { z } from 'zod';
import { TEXT_ALIGN } from '../../../schema/common';
import { HEADING_LEVELS, HEADING_SIZES, HEADING_TONES, headingDefaults } from './Heading.props';

export const headingSchema = z
  .object({
    as: z
      .enum(HEADING_LEVELS)
      .describe(
        'Heading level. Required: choose it from the page outline (levels must not skip, WCAG 1.3.1), independently of how big it should look.',
      ),
    size: z
      .enum(HEADING_SIZES)
      .optional()
      .describe('Visual size. Defaults to the size matching the level (h2 → heading2).'),
    tone: z
      .enum(HEADING_TONES)
      .default(headingDefaults.tone)
      .describe('Text colour. `inherit` keeps the surrounding colour.'),
    align: z.enum(TEXT_ALIGN).default(headingDefaults.align).describe('Text alignment.'),
  })
  .describe('A section heading. Level (`as`) and visual size (`size`) are set separately.');

export type HeadingOwnProps = z.input<typeof headingSchema>;
