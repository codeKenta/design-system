import { componentVars, vars } from '@ds/theme/contract';
import { style, styleVariants } from '@vanilla-extract/css';
import { components } from '../../../styles/layers.css';
import { INTENT_KEYS, type IntentKey } from '../../../tokens';

export const badge = style({
  '@layer': {
    [components]: {
      display: 'inline-flex',
      alignItems: 'center',
      gap: vars.space['3xs'],
      paddingInline: componentVars.badge.paddingX,
      paddingBlock: componentVars.badge.paddingY,
      borderRadius: componentVars.badge.radius,
      // Transparent border keeps the badge outlined in forced-colours (high contrast) mode.
      border: `${vars.borderWidth.default} solid transparent`,
      fontFamily: vars.typography.caption.family,
      fontSize: vars.typography.caption.size,
      lineHeight: vars.typography.caption.lineHeight,
      letterSpacing: vars.typography.caption.letterSpacing,
      fontWeight: vars.typography.label.weight,
      whiteSpace: 'nowrap',
    },
  },
});

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
type ColorKey = keyof typeof vars.color;

/** `subtle`: tint + intent text; `solid`: fill + on-fill text. Both pairs are contrast-checked. */
export const tones = styleVariants(
  Object.fromEntries(
    INTENT_KEYS.flatMap((tone) => [
      [`${tone}-subtle`, { bg: `${tone}Subtle` as ColorKey, fg: `${tone}Text` as ColorKey }],
      [`${tone}-solid`, { bg: tone as ColorKey, fg: `on${cap(tone)}` as ColorKey }],
    ]),
  ) as Record<`${IntentKey}-${'subtle' | 'solid'}`, { bg: ColorKey; fg: ColorKey }>,
  ({ bg, fg }) => ({
    '@layer': { [components]: { backgroundColor: vars.color[bg], color: vars.color[fg] } },
  }),
);
