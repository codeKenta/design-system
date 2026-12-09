import { z } from 'zod';
import {
  componentSchema,
  semanticSchema,
  semanticTypes,
  walkSchema,
  type SchemaNode,
  type TokenType,
} from './schema.ts';
import { valueSchemas } from './validate.ts';
import {
  BORDER_WIDTH_SCALE,
  DURATION_SCALE,
  FONT_SIZE_SCALE,
  FONT_WEIGHT_SCALE,
  LETTER_SPACING_SCALE,
  LINE_HEIGHT_SCALE,
  RADIUS_SCALE,
  SHADOW_PATTERN,
  SPACE_SCALE,
} from './values.ts';

/**
 * Per-token overrides: every semantic token except colours and font stacks (those come from the
 * brand's seeds and typography), and every component token. One description per token, shared by
 * the brand input's JSON Schema (what a generator reads) and the theme editor's controls.
 */

/** Semantic groups a brand may not override token by token. */
export const NON_OVERRIDABLE_SEMANTIC = ['color', 'font'] as const;

/** One step of a slider: the scale's name for it and the CSS value. */
export interface SliderStep {
  name: string;
  value: string;
}

/** One option of a dropdown. */
export interface SelectOption {
  value: string;
  label: string;
}

/** How the editor offers a field. Sliders snap to the core scale's steps. */
export type FieldControl =
  | { kind: 'color' }
  | { kind: 'slider'; steps: readonly SliderStep[] }
  | { kind: 'select'; options: readonly SelectOption[]; searchable: true }
  | { kind: 'font' }
  | { kind: 'text'; pattern: string; placeholder: string };

const steps = (scale: Record<string, string>): readonly SliderStep[] =>
  Object.entries(scale).map(([name, value]) => ({ name, value }));

/** Easings offered by name; any other `cubic-bezier()` stays valid. */
export const EASING_OPTIONS: readonly SelectOption[] = [
  { value: 'cubic-bezier(0.2, 0, 0, 1)', label: 'Standard' },
  { value: 'cubic-bezier(0.3, 0, 0, 1)', label: 'Emphasized' },
  { value: 'linear', label: 'Linear' },
  { value: 'ease', label: 'Ease' },
  { value: 'ease-in', label: 'Ease in' },
  { value: 'ease-out', label: 'Ease out' },
  { value: 'ease-in-out', label: 'Ease in-out' },
];

/** The control for a token of each type. */
export const TOKEN_CONTROLS: Record<TokenType, FieldControl> = {
  color: { kind: 'color' },
  space: { kind: 'slider', steps: steps(SPACE_SCALE) },
  radius: { kind: 'slider', steps: steps(RADIUS_SCALE) },
  borderWidth: { kind: 'slider', steps: steps(BORDER_WIDTH_SCALE) },
  fontFamily: { kind: 'font' },
  fontSize: { kind: 'slider', steps: steps(FONT_SIZE_SCALE) },
  fontWeight: { kind: 'slider', steps: steps(FONT_WEIGHT_SCALE) },
  lineHeight: { kind: 'slider', steps: steps(LINE_HEIGHT_SCALE) },
  letterSpacing: { kind: 'slider', steps: steps(LETTER_SPACING_SCALE) },
  shadow: {
    kind: 'text',
    pattern: SHADOW_PATTERN.source,
    placeholder: '0 1px 3px 0 #0000001f',
  },
  duration: { kind: 'slider', steps: steps(DURATION_SCALE) },
  easing: { kind: 'select', options: EASING_OPTIONS, searchable: true },
};

const TYPE_NOUN: Record<TokenType, string> = {
  color: 'Colour',
  space: 'Spacing',
  radius: 'Corner radius',
  borderWidth: 'Border width',
  fontFamily: 'Font',
  fontSize: 'Font size',
  fontWeight: 'Font weight',
  lineHeight: 'Line height',
  letterSpacing: 'Letter spacing',
  shadow: 'Shadow',
  duration: 'Duration',
  easing: 'Easing',
};

const TEXT_ROLES: Record<string, string> = {
  display: 'Display',
  heading1: 'Heading 1',
  heading2: 'Heading 2',
  heading3: 'Heading 3',
  heading4: 'Heading 4',
  heading5: 'Heading 5',
  heading6: 'Heading 6',
  body: 'Body',
  bodySm: 'Small body',
  label: 'Label',
  caption: 'Caption',
  code: 'Code',
};

const TYPOGRAPHY_PROPS: Record<string, string> = {
  family: 'Font',
  size: 'Size',
  weight: 'Weight',
  lineHeight: 'Line height',
  letterSpacing: 'Letter spacing',
};

/** Labels and descriptions of semantic tokens other than typography, which are generated. */
const SEMANTIC_TEXT: Record<string, [label: string, description: string]> = {
  'space.3xs': ['Space 3XS', 'Smallest spacing step, e.g. between an icon and its text.'],
  'space.2xs': ['Space 2XS', 'Very tight spacing.'],
  'space.xs': ['Space XS', 'Tight spacing, e.g. vertical button padding.'],
  'space.sm': ['Space SM', 'Small spacing, e.g. between a label and its field.'],
  'space.md': ['Space MD', 'Default spacing, e.g. horizontal button padding.'],
  'space.lg': ['Space LG', 'Large spacing, e.g. card padding.'],
  'space.xl': ['Space XL', 'Spacing between groups of content.'],
  'space.2xl': ['Space 2XL', 'Spacing between sections inside a block.'],
  'space.3xl': ['Space 3XL', 'Largest step: padding of page sections.'],
  'radius.none': ['No radius', 'Square corners, for elements that must never round.'],
  'radius.control': ['Control radius', 'Corners of buttons, inputs and other controls.'],
  'radius.container': ['Container radius', 'Corners of cards, dialogs and images in blocks.'],
  'radius.pill': ['Pill radius', 'Fully rounded ends, e.g. badges and avatars.'],
  'borderWidth.default': ['Border width', 'Default border, e.g. inputs and cards.'],
  'borderWidth.strong': ['Strong border width', 'Emphasised borders, e.g. selected states.'],
  'focus.width': ['Focus ring width', 'Thickness of the keyboard focus ring.'],
  'focus.offset': ['Focus ring offset', 'Gap between an element and its focus ring.'],
  'elevation.raised': [
    'Raised shadow',
    'Shadow of raised surfaces such as cards. An override applies to light and dark mode alike; `none` removes it.',
  ],
  'elevation.overlay': [
    'Overlay shadow',
    'Shadow of menus, popovers and tooltips. An override applies to light and dark mode alike.',
  ],
  'elevation.modal': [
    'Modal shadow',
    'Shadow of dialogs. An override applies to light and dark mode alike.',
  ],
  'motion.fast': ['Fast duration', 'Small, quick transitions such as hover colours.'],
  'motion.base': ['Base duration', 'Most transitions, e.g. opening a menu.'],
  'motion.slow': ['Slow duration', 'Large transitions, e.g. dialogs and toasts.'],
  'motion.easeStandard': ['Standard easing', 'Easing of most transitions.'],
  'motion.easeEmphasized': [
    'Emphasized easing',
    'Easing of entering and attention-grabbing motion.',
  ],
};

const SEMANTIC_GROUPS: Record<string, [group: string, description: string]> = {
  space: ['Spacing', 'Spacing steps from tightest to loosest. Density sets them all at once.'],
  radius: ['Shape', 'Corner radii. Shape sets them all at once.'],
  borderWidth: ['Borders', 'Border widths.'],
  focus: ['Borders', 'The keyboard focus ring.'],
  typography: [
    'Typography',
    'Text styles. Fonts, heading weight and type scale set them; override single values here.',
  ],
  elevation: ['Elevation', 'Shadows. Elevation sets them all at once.'],
  motion: ['Motion', 'Transition durations and easings.'],
};

const COMPONENTS: Record<string, [label: string, description: string]> = {
  button: ['Button', 'Buttons. Unset tokens follow the semantic tokens.'],
  card: ['Card', 'Cards and card-like surfaces.'],
  icon: ['Icon', 'Icon sizes. Fixed by default, so density does not change them.'],
  avatar: ['Avatar', 'Avatar sizes and corners.'],
  badge: ['Badge', 'Badges.'],
  input: ['Input', 'Text inputs, textareas and selects.'],
  checkbox: ['Checkbox', 'Checkboxes.'],
  section: ['Section', 'Page sections (blocks).'],
};

const COMPONENT_TEXT: Record<string, [label: string, description: string]> = {
  'button.paddingX': ['Horizontal padding', 'Space left and right of the label.'],
  'button.paddingY': ['Vertical padding', 'Space above and below the label.'],
  'button.gap': ['Icon gap', 'Space between an icon and the label.'],
  'button.radius': ['Corner radius', 'Corners of buttons.'],
  'button.fontWeight': ['Font weight', 'Weight of button labels.'],
  'button.letterSpacing': ['Letter spacing', 'Letter spacing of button labels.'],
  'card.padding': ['Padding', 'Space inside cards.'],
  'card.radius': ['Corner radius', 'Corners of cards.'],
  'card.borderWidth': ['Border width', 'Card outline; zero for none.'],
  'card.shadow': ['Shadow', 'Card shadow, e.g. `{semantic.elevation.raised}` or `none`.'],
  'icon.sizeSm': ['Small size', 'Small icons, e.g. inside badges.'],
  'icon.sizeMd': ['Medium size', 'Default icon size.'],
  'icon.sizeLg': ['Large size', 'Large icons, e.g. in alerts.'],
  'avatar.sizeSm': ['Small size', 'Small avatars.'],
  'avatar.sizeMd': ['Medium size', 'Default avatar size.'],
  'avatar.sizeLg': ['Large size', 'Large avatars.'],
  'avatar.radius': ['Corner radius', 'Avatar corners: pill for circles.'],
  'badge.paddingX': ['Horizontal padding', 'Space left and right of badge text.'],
  'badge.paddingY': ['Vertical padding', 'Space above and below badge text.'],
  'badge.radius': ['Corner radius', 'Badge corners.'],
  'input.paddingX': ['Horizontal padding', 'Space left and right of the text.'],
  'input.paddingY': ['Vertical padding', 'Space above and below the text.'],
  'input.radius': ['Corner radius', 'Corners of inputs.'],
  'input.borderWidth': ['Border width', 'Input outline.'],
  'checkbox.size': ['Size', 'Width and height of the box.'],
  'checkbox.radius': ['Corner radius', 'Corners of the box.'],
  'section.borderWidth': ['Divider width', 'Rule between stacked sections; zero for none.'],
};

/** A token that can be overridden, with what the editor and a generator need to know about it. */
export interface OverrideField {
  /** Path inside the brand input, e.g. `overrides.component.button.radius`. */
  path: string;
  tier: 'semantic' | 'component';
  /** Path of the token inside its tier, e.g. `button.radius`. */
  token: string;
  type: TokenType;
  label: string;
  description: string;
  group: string;
  control: FieldControl;
  /**
   * Component tokens only: the semantic tokens of the same type it may follow instead of a
   * literal value, written as `{semantic.…}`. Unset component tokens follow their default.
   */
  references: readonly string[];
}

const referencesOf = (type: TokenType): readonly string[] =>
  [...semanticTypes]
    .filter(([path, t]) => t === type && !path.startsWith('color.'))
    .map(([path]) => `{semantic.${path}}`);

function semanticField(token: string, type: TokenType): OverrideField {
  const [group = '', role = '', prop = ''] = token.split('.');
  const [groupLabel] = SEMANTIC_GROUPS[group] ?? [group];
  let text = SEMANTIC_TEXT[token];
  if (!text && group === 'typography') {
    const roleLabel = TEXT_ROLES[role] ?? role;
    const propLabel = TYPOGRAPHY_PROPS[prop] ?? prop;
    text = [
      `${roleLabel} ${propLabel.toLowerCase()}`,
      `${TYPE_NOUN[type]} of the ${roleLabel} text style.`,
    ];
  }
  const [label, description] = text ?? [token, `${TYPE_NOUN[type]} token ${token}.`];
  return {
    path: `overrides.semantic.${token}`,
    tier: 'semantic',
    token,
    type,
    label,
    description,
    group: groupLabel,
    control: TOKEN_CONTROLS[type],
    references: [],
  };
}

function componentField(token: string, type: TokenType): OverrideField {
  const [component = ''] = token.split('.');
  const [componentLabel] = COMPONENTS[component] ?? [component];
  const [label, description] = COMPONENT_TEXT[token] ?? [
    token,
    `${TYPE_NOUN[type]} of ${component}.`,
  ];
  return {
    path: `overrides.component.${token}`,
    tier: 'component',
    token,
    type,
    label,
    description: `${description} A value from the scale, or a \`{semantic.…}\` reference to follow a semantic token.`,
    group: `Components / ${componentLabel}`,
    control: TOKEN_CONTROLS[type],
    references: referencesOf(type),
  };
}

/** Every token a brand can override, in schema order. */
export const OVERRIDE_FIELDS: readonly OverrideField[] = (() => {
  const fields: OverrideField[] = [];
  const skip = new Set<string>(NON_OVERRIDABLE_SEMANTIC);
  walkSchema(semanticSchema, (path, type) => {
    if (!skip.has(path[0] ?? '')) fields.push(semanticField(path.join('.'), type));
  });
  walkSchema(componentSchema, (path, type) => fields.push(componentField(path.join('.'), type)));
  return fields;
})();

const byPath = new Map(OVERRIDE_FIELDS.map((field) => [field.path, field]));

/** The override field at a brand input path, if that path is overridable. */
export const overrideField = (path: string): OverrideField | undefined => byPath.get(path);

/** Zod schema of one override value: the token type's values, plus semantic references for component tokens. */
function leafSchema(field: OverrideField): z.ZodType<string> {
  const literal = valueSchemas[field.type];
  const [first, ...rest] = field.references;
  const schema = first ? z.union([literal, z.enum([first, ...rest])]) : literal;
  return schema.optional().describe(field.description) as unknown as z.ZodType<string>;
}

function groupSchema(
  node: SchemaNode,
  tier: 'semantic' | 'component',
  path: string[],
  describe: (path: string[]) => string,
): z.ZodType {
  if (typeof node === 'string') {
    const field = byPath.get(`overrides.${tier}.${path.join('.')}`);
    if (!field) throw new Error(`No override field for ${tier}.${path.join('.')}`);
    return leafSchema(field);
  }
  const entries = Object.entries(node)
    .filter(
      ([key]) =>
        path.length > 0 || tier !== 'semantic' || !NON_OVERRIDABLE_SEMANTIC.includes(key as never),
    )
    .map(([key, child]) => [key, groupSchema(child, tier, [...path, key], describe)]);
  return z.strictObject(Object.fromEntries(entries)).optional().describe(describe(path));
}

const describeSemantic = (path: string[]): string => {
  if (path.length === 0)
    return 'Semantic tokens other than colours and font stacks, applied to both modes, e.g. `{ "radius": { "control": "0.5rem" } }`.';
  if (path.length === 1) return SEMANTIC_GROUPS[path[0] ?? '']?.[1] ?? path.join('.');
  const role = TEXT_ROLES[path[1] ?? ''] ?? path[1];
  return `The ${String(role)} text style.`;
};

const describeComponent = (path: string[]): string =>
  path.length === 0
    ? 'Component tokens, e.g. `{ "button": { "radius": "{semantic.radius.pill}" } }`. Unset tokens follow their defaults.'
    : (COMPONENTS[path[0] ?? '']?.[1] ?? path.join('.'));

/** Runtime schema of `overrides` in a brand input: every overridable token, all optional. */
export const overridesSchema = z
  .strictObject({
    semantic: groupSchema(semanticSchema, 'semantic', [], describeSemantic),
    component: groupSchema(componentSchema, 'component', [], describeComponent),
  })
  .optional()
  .describe(
    'Single tokens set by hand, applied to both modes, on top of what the seeds and choices produce. Colours cannot be overridden: they come from seeds, so every theme stays accessible.',
  );
