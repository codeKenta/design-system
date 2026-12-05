import { componentVars, vars } from '@ds/theme/contract';
import { SPACE_SCALE } from '@ds/tokens';
import { style, styleVariants } from '@vanilla-extract/css';
import { components } from '../../../styles/layers.css';
import type { ButtonSize, ButtonTone, ButtonVariant } from './Button.props';

// Loading buttons set aria-disabled but keep their colours: they are busy, not unavailable, so
// their text must still meet contrast (which `aria-disabled` would exempt from axe's check).
const DISABLED = '&:disabled, &[aria-disabled="true"]:not([aria-busy="true"])';
const INTERACTIVE = ':not(:disabled):not([aria-disabled="true"])';

/** Shared by Button and IconButton. */
export const base = style({
  '@layer': {
    [components]: {
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      gap: componentVars.button.gap,
      margin: 0,
      borderRadius: componentVars.button.radius,
      // Always a border (transparent on solid/ghost) so sizes match and forced-colours mode
      // still outlines the button.
      border: `${vars.borderWidth.default} solid transparent`,
      fontFamily: vars.typography.label.family,
      fontSize: vars.typography.label.size,
      lineHeight: vars.typography.label.lineHeight,
      fontWeight: componentVars.button.fontWeight,
      letterSpacing: componentVars.button.letterSpacing,
      textDecoration: 'none',
      whiteSpace: 'nowrap',
      cursor: 'pointer',
      userSelect: 'none',
      transitionProperty: 'background-color, border-color, color',
      transitionDuration: vars.motion.fast,
      transitionTimingFunction: vars.motion.easeStandard,
      selectors: {
        [DISABLED]: { cursor: 'not-allowed' },
        '&[aria-busy="true"]': { cursor: 'progress' },
      },
    },
  },
});

/** Minimum heights keep every size at or above the 24px target size (WCAG 2.5.8). */
export const size = styleVariants(
  {
    sm: {
      minBlockSize: SPACE_SCALE['8'],
      paddingInline: vars.space.sm,
      paddingBlock: vars.space['3xs'],
    },
    md: {
      minBlockSize: SPACE_SCALE['10'],
      paddingInline: componentVars.button.paddingX,
      paddingBlock: componentVars.button.paddingY,
    },
    lg: {
      minBlockSize: SPACE_SCALE['12'],
      paddingInline: vars.space.lg,
      paddingBlock: vars.space.sm,
    },
  } satisfies Record<ButtonSize, object>,
  (rule) => ({ '@layer': { [components]: rule } }),
);

/** Square IconButton sizes, matching the Button heights. */
export const squareSize = styleVariants(
  {
    sm: SPACE_SCALE['8'],
    md: SPACE_SCALE['10'],
    lg: SPACE_SCALE['12'],
  } satisfies Record<ButtonSize, string>,
  (side) => ({
    '@layer': { [components]: { inlineSize: side, blockSize: side, padding: 0, flexShrink: 0 } },
  }),
);

export const fullWidth = style({ '@layer': { [components]: { inlineSize: '100%' } } });

const cap = <S extends string>(s: S) => (s.charAt(0).toUpperCase() + s.slice(1)) as Capitalize<S>;
type C = keyof typeof vars.color;

/**
 * Colours per variant and tone. Every combination uses a pair from CONTRAST_PAIRS:
 * solid = on-fill text on fill/hover/active; outline and ghost = intent text on surfaces and on
 * the subtle tint (hover). Disabled uses the disabled pair (exempt from contrast, WCAG 1.4.3).
 */
function colors(variant: ButtonVariant, tone: ButtonTone) {
  const c = (key: string) => vars.color[key as C];
  const disabled = {
    backgroundColor: variant === 'solid' ? vars.color.disabled : 'transparent',
    borderColor: variant === 'outline' ? vars.color.border : 'transparent',
    color: vars.color.onDisabled,
  };
  if (variant === 'solid') {
    return {
      backgroundColor: c(tone),
      color: c(`on${cap(tone)}`),
      selectors: {
        [`&:hover${INTERACTIVE}`]: {
          backgroundColor: c(`${tone}Hover`),
        },
        [`&:active${INTERACTIVE}`]: {
          backgroundColor: c(`${tone}Active`),
        },
        [DISABLED]: disabled,
      },
    };
  }
  return {
    backgroundColor: 'transparent',
    color: c(`${tone}Text`),
    borderColor: variant === 'outline' ? c(`${tone}Text`) : 'transparent',
    selectors: {
      [`&:hover${INTERACTIVE}`]: { backgroundColor: c(`${tone}Subtle`) },
      [DISABLED]: disabled,
    },
  };
}

const VARIANTS = ['solid', 'outline', 'ghost'] as const satisfies readonly ButtonVariant[];
const TONES = ['primary', 'neutral', 'danger'] as const satisfies readonly ButtonTone[];

export const appearance = styleVariants(
  Object.fromEntries(
    VARIANTS.flatMap((v) => TONES.map((t) => [`${v}-${t}`, colors(v, t)])),
  ) as Record<`${ButtonVariant}-${ButtonTone}`, ReturnType<typeof colors>>,
  (rule) => ({ '@layer': { [components]: rule } }),
);
