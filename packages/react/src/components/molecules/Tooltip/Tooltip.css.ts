import { vars } from '@ds/theme/contract';
import { SPACE_SCALE, Z_INDEX } from '@ds/tokens';
import { keyframes, style } from '@vanilla-extract/css';
import { components } from '../../../styles/layers.css';

const fadeIn = keyframes({ from: { opacity: 0 }, to: { opacity: 1 } });

/** Inverse surface, so it stands out on any page colour. */
export const content = style({
  '@layer': {
    [components]: {
      zIndex: Z_INDEX.tooltip,
      maxInlineSize: `calc(${SPACE_SCALE['20']} * 4)`,
      paddingInline: vars.space.sm,
      paddingBlock: vars.space['2xs'],
      borderRadius: vars.radius.control,
      backgroundColor: vars.color.surfaceInverse,
      color: vars.color.textInverse,
      boxShadow: vars.elevation.overlay,
      fontFamily: vars.typography.bodySm.family,
      fontSize: vars.typography.bodySm.size,
      fontWeight: vars.typography.bodySm.weight,
      lineHeight: vars.typography.bodySm.lineHeight,
      letterSpacing: vars.typography.bodySm.letterSpacing,
      overflowWrap: 'break-word',
      animationName: fadeIn,
      animationDuration: vars.motion.fast,
      animationTimingFunction: vars.motion.easeStandard,
    },
  },
});

export const arrow = style({ '@layer': { [components]: { fill: vars.color.surfaceInverse } } });
