import type {
  BorderWidthValue,
  DurationValue,
  FontSizeValue,
  FontWeightValue,
  HexColor,
  LetterSpacingValue,
  LineHeightValue,
  RadiusValue,
  SpaceValue,
} from './values.ts';

/**
 * The token schema: every token path and its type. TypeScript types, runtime validation, CSS
 * variable names and (later) the vanilla-extract contract are all derived from this one object.
 *
 * Tiers:
 * - core: raw scales (see values.ts and the generated colour palettes). Not part of a theme.
 * - semantic: global meaning, one value set per mode. Components read these.
 * - component: local tokens used only by the named component. Values are literal or a reference
 *   to a semantic token of the same type, and default to references.
 */

export type TokenType =
  | 'color'
  | 'space'
  | 'radius'
  | 'borderWidth'
  | 'fontFamily'
  | 'fontSize'
  | 'fontWeight'
  | 'lineHeight'
  | 'letterSpacing'
  | 'shadow'
  | 'duration'
  | 'easing';

export interface TokenValueMap {
  color: HexColor;
  space: SpaceValue;
  radius: RadiusValue;
  borderWidth: BorderWidthValue;
  fontFamily: string;
  fontSize: FontSizeValue;
  fontWeight: FontWeightValue;
  lineHeight: LineHeightValue;
  letterSpacing: LetterSpacingValue;
  shadow: string;
  duration: DurationValue;
  easing: string;
}

export type SchemaNode = TokenType | { readonly [key: string]: SchemaNode };

const typography = {
  family: 'fontFamily',
  size: 'fontSize',
  weight: 'fontWeight',
  lineHeight: 'lineHeight',
  letterSpacing: 'letterSpacing',
} as const;

/** Intents share one shape: a solid fill with states, text on it, a tint, and text in the intent colour. */
export const INTENTS = [
  'primary',
  'accent',
  'neutral',
  'success',
  'warning',
  'danger',
  'info',
] as const;
export type Intent = (typeof INTENTS)[number];

const intentColors = <I extends Intent>(intent: I) => {
  const cap = (intent.charAt(0).toUpperCase() + intent.slice(1)) as Capitalize<I>;
  return {
    [intent]: 'color',
    [`${intent}Hover`]: 'color',
    [`${intent}Active`]: 'color',
    [`on${cap}`]: 'color',
    [`${intent}Subtle`]: 'color',
    [`${intent}Text`]: 'color',
  } as {
    [
      K in I | `${I}Hover` | `${I}Active` | `on${Capitalize<I>}` | `${I}Subtle` | `${I}Text`
    ]: 'color';
  };
};

export const semanticSchema = {
  color: {
    background: 'color',
    surface: 'color',
    surfaceRaised: 'color',
    surfaceSunken: 'color',
    surfaceInverse: 'color',
    text: 'color',
    textMuted: 'color',
    textInverse: 'color',
    border: 'color',
    borderStrong: 'color',
    focusRing: 'color',
    overlay: 'color',
    disabled: 'color',
    onDisabled: 'color',
    ...intentColors('primary'),
    ...intentColors('accent'),
    ...intentColors('neutral'),
    ...intentColors('success'),
    ...intentColors('warning'),
    ...intentColors('danger'),
    ...intentColors('info'),
  },
  space: {
    '3xs': 'space',
    '2xs': 'space',
    xs: 'space',
    sm: 'space',
    md: 'space',
    lg: 'space',
    xl: 'space',
    '2xl': 'space',
    '3xl': 'space',
  },
  radius: {
    none: 'radius',
    control: 'radius',
    container: 'radius',
    pill: 'radius',
  },
  borderWidth: {
    default: 'borderWidth',
    strong: 'borderWidth',
  },
  focus: {
    width: 'borderWidth',
    offset: 'borderWidth',
  },
  font: {
    sans: 'fontFamily',
    serif: 'fontFamily',
    mono: 'fontFamily',
  },
  typography: {
    display: typography,
    heading1: typography,
    heading2: typography,
    heading3: typography,
    heading4: typography,
    heading5: typography,
    heading6: typography,
    body: typography,
    bodySm: typography,
    label: typography,
    caption: typography,
    code: typography,
  },
  elevation: {
    raised: 'shadow',
    overlay: 'shadow',
    modal: 'shadow',
  },
  motion: {
    fast: 'duration',
    base: 'duration',
    slow: 'duration',
    easeStandard: 'easing',
    easeEmphasized: 'easing',
  },
} as const satisfies SchemaNode;

/**
 * Component tokens. Add one only when a brand must be able to diverge for that component alone;
 * otherwise components read semantic tokens directly. Names must not clash with semantic groups
 * (they share the CSS variable namespace).
 */
export const componentSchema = {
  button: {
    paddingX: 'space',
    paddingY: 'space',
    gap: 'space',
    radius: 'radius',
    fontWeight: 'fontWeight',
    letterSpacing: 'letterSpacing',
  },
  card: {
    padding: 'space',
    radius: 'radius',
    borderWidth: 'borderWidth',
    shadow: 'shadow',
  },
  icon: {
    sizeSm: 'fontSize',
    sizeMd: 'fontSize',
    sizeLg: 'fontSize',
  },
  avatar: {
    sizeSm: 'space',
    sizeMd: 'space',
    sizeLg: 'space',
    radius: 'radius',
  },
  badge: {
    paddingX: 'space',
    paddingY: 'space',
    radius: 'radius',
  },
  input: {
    paddingX: 'space',
    paddingY: 'space',
    radius: 'radius',
    borderWidth: 'borderWidth',
  },
  checkbox: {
    size: 'space',
    radius: 'radius',
  },
  /** Page sections (blocks): a rule between stacked sections. Zero unless a brand wants one. */
  section: {
    borderWidth: 'borderWidth',
  },
} as const satisfies SchemaNode;

export type SemanticSchema = typeof semanticSchema;
export type ComponentSchema = typeof componentSchema;

/** Values for a schema subtree. */
export type ValuesOf<S> = S extends TokenType
  ? TokenValueMap[S]
  : { -readonly [K in keyof S]: ValuesOf<S[K]> };

/** Dot paths of every leaf in `S` whose type is `T`, e.g. `radius.control`. */
export type PathsOfType<S, T extends TokenType, P extends string = ''> = S extends TokenType
  ? S extends T
    ? P
    : never
  : {
      [K in keyof S & string]: PathsOfType<S[K], T, P extends '' ? K : `${P}.${K}`>;
    }[keyof S & string];

/** A reference to a semantic token of type `T`, e.g. `{semantic.radius.control}`. */
export type SemanticRef<T extends TokenType = TokenType> =
  `{semantic.${PathsOfType<SemanticSchema, T>}}`;

/** Component token values: a literal value or a reference to a semantic token of the same type. */
export type ComponentValuesOf<S> = S extends TokenType
  ? TokenValueMap[S] | SemanticRef<S>
  : { -readonly [K in keyof S]: ComponentValuesOf<S[K]> };

export type SemanticTokens = ValuesOf<SemanticSchema>;
export type ComponentTokens = ComponentValuesOf<ComponentSchema>;
export type SemanticColor = keyof SemanticTokens['color'];

/** All tokens for one mode. */
export interface ModeTokens {
  semantic: SemanticTokens;
  component: ComponentTokens;
}

/** A complete theme: what a brand definition resolves to and what a generator may produce. */
export interface Theme {
  /** Lower-case identifier, used in the `data-ds-brand` attribute. */
  name: string;
  light: ModeTokens;
  dark: ModeTokens;
}

export const MODES = ['light', 'dark'] as const;
export type Mode = (typeof MODES)[number];

/** Visits every leaf of a schema with its path. */
export function walkSchema(
  node: SchemaNode,
  visit: (path: string[], type: TokenType) => void,
  path: string[] = [],
): void {
  if (typeof node === 'string') {
    visit(path, node);
    return;
  }
  for (const [key, child] of Object.entries(node)) walkSchema(child, visit, [...path, key]);
}

/** Map of semantic token path (dot-joined) → type, for reference checks. */
export const semanticTypes: ReadonlyMap<string, TokenType> = (() => {
  const types = new Map<string, TokenType>();
  walkSchema(semanticSchema, (path, type) => types.set(path.join('.'), type));
  return types;
})();
