import { z } from 'zod';
import { textToneSchema } from '../../../schema/common';
import { ICON_SIZES, iconDefaults } from './Icon.props';

/** Serialisable props only; `icon` (a lucide-react component) is documented on the component. */
export const iconSchema = z
  .object({
    size: z
      .enum(ICON_SIZES)
      .default(iconDefaults.size)
      .describe(
        'Icon size. `inherit` matches the surrounding text; the others come from icon tokens.',
      ),
    tone: textToneSchema.default(iconDefaults.tone),
    label: z
      .string()
      .optional()
      .describe(
        'Accessible name for an icon that carries meaning on its own. Leave out for decorative icons, which are then hidden from assistive technology.',
      ),
  })
  .describe(
    'An icon from lucide-react, sized and coloured with tokens. Decorative unless given a label.',
  );

export type IconOwnProps = z.input<typeof iconSchema>;
