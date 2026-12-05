import { BREAKPOINTS } from '@ds/tokens';
import { vars } from '@ds/theme/contract';
import { createSprinkles, defineProperties } from '@vanilla-extract/sprinkles';
import { BORDER_OPTIONS, ELEVATION_KEYS, RADIUS_KEYS, SPACE_KEYS, SURFACE_KEYS } from '../tokens';
import { utilities } from './layers.css';

const fromKeys = <K extends string, V>(keys: readonly K[], value: (key: K) => V) =>
  Object.fromEntries(keys.map((key) => [key, value(key)])) as Record<K, V>;

const space = { none: '0', ...fromKeys(SPACE_KEYS, (k) => vars.space[k]) };
export const GRID_COLUMNS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12] as const;

/** Token-bound layout properties that can change per breakpoint (mobile first). */
const responsiveProperties = defineProperties({
  '@layer': utilities,
  conditions: {
    base: {},
    sm: { '@media': `screen and (min-width: ${BREAKPOINTS.sm})` },
    md: { '@media': `screen and (min-width: ${BREAKPOINTS.md})` },
    lg: { '@media': `screen and (min-width: ${BREAKPOINTS.lg})` },
    xl: { '@media': `screen and (min-width: ${BREAKPOINTS.xl})` },
  },
  defaultCondition: 'base',
  properties: {
    gap: space,
    paddingTop: space,
    paddingBottom: space,
    paddingLeft: space,
    paddingRight: space,
    gridTemplateColumns: fromKeys(
      GRID_COLUMNS.map(String) as `${(typeof GRID_COLUMNS)[number]}`[],
      (n) => `repeat(${n}, minmax(0, 1fr))`,
    ),
    alignItems: {
      start: 'flex-start',
      center: 'center',
      end: 'flex-end',
      stretch: 'stretch',
      baseline: 'baseline',
    },
    justifyContent: {
      start: 'flex-start',
      center: 'center',
      end: 'flex-end',
      between: 'space-between',
    },
  },
  shorthands: {
    padding: ['paddingTop', 'paddingBottom', 'paddingLeft', 'paddingRight'],
    paddingInline: ['paddingLeft', 'paddingRight'],
    paddingBlock: ['paddingTop', 'paddingBottom'],
  },
});

const surfaceText = {
  background: vars.color.text,
  surface: vars.color.text,
  surfaceRaised: vars.color.text,
  surfaceSunken: vars.color.text,
  surfaceInverse: vars.color.textInverse,
} as const;

/** Token-bound visual properties. Surfaces set their paired text colour too (contrast-safe). */
const staticProperties = defineProperties({
  '@layer': utilities,
  properties: {
    background: fromKeys(SURFACE_KEYS, (k) => ({
      backgroundColor: vars.color[k],
      color: surfaceText[k],
    })),
    borderRadius: fromKeys(RADIUS_KEYS, (k) => vars.radius[k]),
    boxShadow: { none: 'none', ...fromKeys(ELEVATION_KEYS, (k) => vars.elevation[k]) },
    border: fromKeys(BORDER_OPTIONS, (k) =>
      k === 'none'
        ? 'none'
        : `${k === 'strong' ? vars.borderWidth.strong : vars.borderWidth.default} solid ${
            k === 'strong' ? vars.color.borderStrong : vars.color.border
          }`,
    ),
  },
});

export const sprinkles = createSprinkles(responsiveProperties, staticProperties);
export type Sprinkles = Parameters<typeof sprinkles>[0];
