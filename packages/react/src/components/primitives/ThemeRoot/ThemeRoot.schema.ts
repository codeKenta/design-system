import { BRANDS, MODES } from '@ds/tokens';
import { z } from 'zod';
import { themeRootDefaults } from './ThemeRoot.props';

/** Serialisable props only; `theme` (a Theme object) is documented on the component. */
export const themeRootSchema = z
  .object({
    brand: z
      .enum(BRANDS)
      .default(themeRootDefaults.brand)
      .describe('Brand theme for this region. Ignored when `theme` is given.'),
    mode: z.enum(MODES).default(themeRootDefaults.mode).describe('Colour mode for this region.'),
  })
  .describe('Applies a brand and mode to a region, including its portalled content.');

export type ThemeRootOwnProps = z.input<typeof themeRootSchema>;
