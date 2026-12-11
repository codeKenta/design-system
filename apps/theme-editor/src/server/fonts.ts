import list from '../fonts/fontsource.json';
import { FontIndex, type FontCategory, type FontInfo } from '../fonts/fonts';

/** Every Fontsource font the editor offers (see scripts/update-fonts.mjs). Server only: ~270 KB. */
export const FONTS: readonly FontInfo[] = list as FontInfo[];
export const fontIndex = new FontIndex(FONTS);

export const FONT_CATEGORIES: readonly FontCategory[] = [
  'sans-serif',
  'serif',
  'slab-serif',
  'monospace',
  'display',
  'handwriting',
  'other',
];

/** Fonts whose family has every word of `query`, optionally of one category. */
export function searchFonts(query = '', category?: FontCategory): FontInfo[] {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  return FONTS.filter(
    (font) =>
      (category === undefined || font.category === category) &&
      words.every((word) => font.family.toLowerCase().includes(word)),
  );
}
