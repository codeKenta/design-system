import { z } from 'zod';
import { LAYOUT_ELEMENTS } from '../../../elements';
import { responsive, spaceOption } from '../../../schema/helpers';
import { BACKGROUND_OPTIONS, BORDER_OPTIONS, RADIUS_KEYS, SHADOW_OPTIONS } from '../../../tokens';
import { boxDefaults } from './Box.props';

export const boxSchema = z
  .object({
    as: z
      .enum(LAYOUT_ELEMENTS)
      .default(boxDefaults.as)
      .describe("Element to render. Pick the one that matches the content's meaning."),
    padding: responsive(spaceOption)
      .optional()
      .describe('Padding on all sides, from the spacing scale. Responsive.'),
    paddingInline: responsive(spaceOption)
      .optional()
      .describe(
        'Padding at the start and end of the line (left and right in horizontal text). Responsive.',
      ),
    paddingBlock: responsive(spaceOption)
      .optional()
      .describe('Padding above and below. Responsive.'),
    background: z
      .enum(BACKGROUND_OPTIONS)
      .default(boxDefaults.background)
      .describe('Surface colour. Also sets the matching text colour, so text stays readable.'),
    radius: z
      .enum(RADIUS_KEYS)
      .default(boxDefaults.radius)
      .describe('Corner rounding, from the brand shape.'),
    border: z
      .enum(BORDER_OPTIONS)
      .default(boxDefaults.border)
      .describe('Border: decorative (`default`) or control-strength (`strong`).'),
    shadow: z.enum(SHADOW_OPTIONS).default(boxDefaults.shadow).describe('Elevation shadow.'),
  })
  .describe('The base layout element: padding, surface, corners, border and shadow from tokens.');

export type BoxOwnProps = z.input<typeof boxSchema>;
