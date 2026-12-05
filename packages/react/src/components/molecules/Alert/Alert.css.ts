import { vars } from '@ds/theme/contract';
import { style, styleVariants } from '@vanilla-extract/css';
import { components } from '../../../styles/layers.css';
import { ALERT_TONES } from './Alert.props';

export const alert = style({
  '@layer': {
    [components]: {
      display: 'flex',
      alignItems: 'flex-start',
      gap: vars.space.sm,
      padding: vars.space.md,
      borderRadius: vars.radius.container,
      borderWidth: vars.borderWidth.default,
      borderStyle: 'solid',
      color: vars.color.text,
      fontFamily: vars.typography.body.family,
      fontSize: vars.typography.body.size,
      lineHeight: vars.typography.body.lineHeight,
      letterSpacing: vars.typography.body.letterSpacing,
    },
  },
});

/** Tint background with body text in `text`; border and icon in the tone's text colour. */
export const tone = styleVariants(
  Object.fromEntries(ALERT_TONES.map((t) => [t, t])) as Record<
    (typeof ALERT_TONES)[number],
    (typeof ALERT_TONES)[number]
  >,
  (t) => ({
    '@layer': {
      [components]: {
        backgroundColor: vars.color[`${t}Subtle`],
        borderColor: vars.color[`${t}Text`],
      },
    },
  }),
);

export const iconTone = styleVariants(
  Object.fromEntries(ALERT_TONES.map((t) => [t, t])) as Record<
    (typeof ALERT_TONES)[number],
    (typeof ALERT_TONES)[number]
  >,
  (t) => ({ '@layer': { [components]: { color: vars.color[`${t}Text`] } } }),
);

/** Centres the icon on the first line of text. */
export const icon = style({
  '@layer': {
    [components]: {
      flexShrink: 0,
      inlineSize: vars.typography.body.size,
      blockSize: `calc(${vars.typography.body.size} * ${vars.typography.body.lineHeight})`,
    },
  },
});

export const content = style({
  '@layer': {
    [components]: {
      flex: 1,
      minInlineSize: 0,
      display: 'flex',
      flexDirection: 'column',
      gap: vars.space['3xs'],
    },
  },
});

export const title = style({
  '@layer': {
    [components]: {
      margin: 0,
      fontFamily: vars.typography.body.family,
      fontSize: vars.typography.body.size,
      fontWeight: vars.typography.label.weight,
      lineHeight: vars.typography.body.lineHeight,
      letterSpacing: vars.typography.body.letterSpacing,
      color: 'inherit',
    },
  },
});

/** Pulls the close button into the panel's padding so it lines up with the first line. */
export const dismiss = style({
  '@layer': {
    [components]: {
      flexShrink: 0,
      marginBlock: `calc(${vars.space.xs} * -1)`,
      marginInlineEnd: `calc(${vars.space.xs} * -1)`,
    },
  },
});
