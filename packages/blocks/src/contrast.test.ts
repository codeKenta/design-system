import { BRANDS, getTheme } from '@ds/theme';
import { contrastRatio, MODES } from '@ds/tokens';
import { genericSuite } from './generic/suite';

const toRgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const toHex = (rgb: number[]) =>
  `#${rgb.map((c) => Math.round(c).toString(16).padStart(2, '0')).join('')}`;
/** `top` at `opacity` over `bottom`, as the browser composites it. */
const over = (top: string, bottom: string, opacity: number) => {
  const [a, b] = [toRgb(top), toRgb(bottom)];
  return toHex(a.map((c, i) => c * opacity + (b[i] ?? 0) * (1 - opacity)));
};

describe('HeroFull scrim', () => {
  const opacity = genericSuite.scrimOpacity / 100;
  // The darkest and lightest possible image pixels bound the scrim colour behind the text.
  const extremes = ['#000000', '#ffffff'];

  it.each(BRANDS.flatMap((brand) => MODES.map((mode) => [brand, mode] as const)))(
    'keeps textInverse (text and focus ring) at 4.5:1 over any image (%s, %s)',
    (brand, mode) => {
      const { surfaceInverse, textInverse } = getTheme(brand)[mode].semantic.color;
      for (const pixel of extremes) {
        const scrim = over(surfaceInverse.slice(0, 7), pixel, opacity);
        expect(contrastRatio(textInverse, scrim)).toBeGreaterThanOrEqual(4.5);
      }
    },
  );
});
