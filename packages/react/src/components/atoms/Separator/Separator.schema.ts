import { z } from 'zod';
import { SEPARATOR_ORIENTATIONS, separatorDefaults } from './Separator.props';

export const separatorSchema = z
  .object({
    orientation: z
      .enum(SEPARATOR_ORIENTATIONS)
      .default(separatorDefaults.orientation)
      .describe('Direction of the line. A vertical separator stretches to the height of its row.'),
    decorative: z
      .boolean()
      .default(separatorDefaults.decorative)
      .describe(
        'Purely visual (hidden from assistive technology). Set to false when it separates content meaningfully; it then uses the stronger border colour (3:1).',
      ),
  })
  .describe('A line that separates content.');

export type SeparatorOwnProps = z.input<typeof separatorSchema>;
