import type { BrandInput } from './brand.ts';
import type { ComponentTokens, Mode, SemanticTokens } from './schema.ts';
import {
  BORDER_WIDTH_SCALE as BW,
  DURATION_SCALE as DUR,
  FONT_SIZE_SCALE as FS,
  FONT_WEIGHT_SCALE as FW,
  LETTER_SPACING_SCALE as LS,
  LINE_HEIGHT_SCALE as LH,
  RADIUS_SCALE as R,
  SPACE_SCALE as S,
} from './values.ts';

/** Brand choices → semantic tokens. Every value is picked from the core scales by name. */

export const SPACE_PRESETS: Record<BrandInput['density'], SemanticTokens['space']> = {
  compact: {
    '3xs': S['0.5'],
    '2xs': S['1'],
    xs: S['1.5'],
    sm: S['2'],
    md: S['3'],
    lg: S['4'],
    xl: S['6'],
    '2xl': S['8'],
    '3xl': S['12'],
  },
  comfortable: {
    '3xs': S['0.5'],
    '2xs': S['1'],
    xs: S['2'],
    sm: S['3'],
    md: S['4'],
    lg: S['6'],
    xl: S['8'],
    '2xl': S['12'],
    '3xl': S['16'],
  },
};

export const RADIUS_PRESETS: Record<BrandInput['shape'], SemanticTokens['radius']> = {
  sharp: { none: R.none, control: R.xs, container: R.xs, pill: R.full },
  soft: { none: R.none, control: R.md, container: R.lg, pill: R.full },
  rounded: { none: R.none, control: R.lg, container: R['2xl'], pill: R.full },
};

type Role = keyof SemanticTokens['typography'];
type Metrics = Pick<SemanticTokens['typography'][Role], 'size' | 'lineHeight' | 'letterSpacing'>;

const m = (
  size: keyof typeof FS,
  lineHeight: keyof typeof LH,
  letterSpacing: keyof typeof LS,
): Metrics => ({
  size: FS[size],
  lineHeight: LH[lineHeight],
  letterSpacing: LS[letterSpacing],
});

const SHARED_TEXT_METRICS = {
  body: m('md', 'normal', 'normal'),
  bodySm: m('sm', 'normal', 'normal'),
  label: m('sm', 'snug', 'normal'),
  caption: m('xs', 'normal', 'wide'),
  code: m('sm', 'normal', 'normal'),
} as const;

export const TYPE_SCALE_PRESETS: Record<
  BrandInput['typography']['scale'],
  Record<Role, Metrics>
> = {
  compact: {
    display: m('4xl', 'tight', 'tighter'),
    heading1: m('3xl', 'tight', 'tighter'),
    heading2: m('2xl', 'snug', 'tight'),
    heading3: m('xl', 'snug', 'tight'),
    heading4: m('lg', 'snug', 'normal'),
    heading5: m('md', 'normal', 'normal'),
    heading6: m('sm', 'normal', 'wide'),
    ...SHARED_TEXT_METRICS,
  },
  default: {
    display: m('5xl', 'tight', 'tighter'),
    heading1: m('4xl', 'tight', 'tighter'),
    heading2: m('3xl', 'snug', 'tight'),
    heading3: m('2xl', 'snug', 'tight'),
    heading4: m('xl', 'snug', 'normal'),
    heading5: m('lg', 'normal', 'normal'),
    heading6: m('md', 'normal', 'normal'),
    ...SHARED_TEXT_METRICS,
  },
  expressive: {
    display: m('6xl', 'tight', 'tighter'),
    heading1: m('5xl', 'tight', 'tighter'),
    heading2: m('4xl', 'tight', 'tighter'),
    heading3: m('3xl', 'snug', 'tight'),
    heading4: m('2xl', 'snug', 'tight'),
    heading5: m('xl', 'snug', 'normal'),
    heading6: m('lg', 'normal', 'normal'),
    ...SHARED_TEXT_METRICS,
  },
};

const HEADING_ROLES = new Set<Role>([
  'display',
  'heading1',
  'heading2',
  'heading3',
  'heading4',
  'heading5',
  'heading6',
]);

export function typographyTokens(
  typography: BrandInput['typography'],
): SemanticTokens['typography'] {
  const metrics = TYPE_SCALE_PRESETS[typography.scale];
  const headingFamily = typography.headings === 'serif' ? typography.serif : typography.sans;
  const role = (name: Role): SemanticTokens['typography'][Role] => {
    const isHeading = HEADING_ROLES.has(name);
    return {
      family: name === 'code' ? typography.mono : isHeading ? headingFamily : typography.sans,
      weight: isHeading ? typography.headingWeight : name === 'label' ? FW.medium : FW.regular,
      ...metrics[name],
    };
  };
  return Object.fromEntries(
    (Object.keys(metrics) as Role[]).map((name) => [name, role(name)]),
  ) as SemanticTokens['typography'];
}

/** Shadows use the darkest neutral (light mode) or black (dark mode) with alpha, as hex8. */
export function elevationTokens(
  elevation: BrandInput['elevation'],
  mode: Mode,
  shadowColor: string,
): SemanticTokens['elevation'] {
  const c = mode === 'light' ? shadowColor : '#000000';
  const a = (light: string, dark: string) => `${c}${mode === 'light' ? light : dark}`;
  switch (elevation) {
    case 'flat':
      return {
        raised: 'none',
        overlay: `0 2px 8px 0 ${a('1f', '66')}`,
        modal: `0 8px 24px 0 ${a('29', '80')}`,
      };
    case 'soft':
      return {
        raised: `0 1px 2px 0 ${a('14', '4d')}, 0 1px 3px 0 ${a('1f', '66')}`,
        overlay: `0 4px 12px -2px ${a('24', '73')}`,
        modal: `0 16px 40px -8px ${a('33', '8c')}`,
      };
    case 'pronounced':
      return {
        raised: `0 2px 4px 0 ${a('1f', '66')}, 0 4px 8px -2px ${a('29', '73')}`,
        overlay: `0 8px 20px -4px ${a('33', '8c')}`,
        modal: `0 24px 56px -12px ${a('47', 'a6')}`,
      };
  }
}

export const FIXED_SEMANTIC = {
  borderWidth: { default: BW.thin, strong: BW.medium },
  focus: { width: BW.medium, offset: BW.medium },
  motion: {
    fast: DUR.fast,
    base: DUR.base,
    slow: DUR.slow,
    easeStandard: 'cubic-bezier(0.2, 0, 0, 1)',
    easeEmphasized: 'cubic-bezier(0.3, 0, 0, 1)',
  },
} as const satisfies Partial<SemanticTokens>;

/** Component defaults: references to semantic tokens, so brands mostly diverge globally. */
export const COMPONENT_DEFAULTS: ComponentTokens = {
  button: {
    paddingX: '{semantic.space.md}',
    paddingY: '{semantic.space.xs}',
    gap: '{semantic.space.xs}',
    radius: '{semantic.radius.control}',
    fontWeight: '{semantic.typography.label.weight}',
    letterSpacing: '{semantic.typography.label.letterSpacing}',
  },
  card: {
    padding: '{semantic.space.lg}',
    radius: '{semantic.radius.container}',
    borderWidth: '{semantic.borderWidth.default}',
    shadow: '{semantic.elevation.raised}',
  },
  // Icon and avatar sizes are literal: they should not change with density.
  icon: {
    sizeSm: FS.md,
    sizeMd: FS.xl,
    sizeLg: FS['2xl'],
  },
  avatar: {
    sizeSm: S['8'],
    sizeMd: S['10'],
    sizeLg: S['12'],
    radius: '{semantic.radius.pill}',
  },
  badge: {
    paddingX: '{semantic.space.xs}',
    paddingY: S['0.5'],
    radius: '{semantic.radius.pill}',
  },
  input: {
    paddingX: '{semantic.space.sm}',
    paddingY: '{semantic.space.xs}',
    radius: '{semantic.radius.control}',
    borderWidth: '{semantic.borderWidth.default}',
  },
  // Box size is literal: a checkbox should not shrink with density (target size, WCAG 2.5.8).
  checkbox: {
    size: S['5'],
    radius: R.xs,
  },
  // Most brands separate sections with background and space alone.
  section: {
    borderWidth: BW.none,
  },
};
