import { getTheme, type Brand, type Mode, type ModeTokens } from '@ds/tokens';
import type { StoryContext } from '@storybook/react-vite';

/** Tokens for the brand and mode selected in the toolbar. */
export function themeTokens(
  context: Pick<StoryContext, 'globals'>,
): ModeTokens & { brand: Brand; mode: Mode } {
  const brand = context.globals['brand'] as Brand;
  const mode = context.globals['mode'] as Mode;
  return { ...getTheme(brand)[mode], brand, mode };
}
