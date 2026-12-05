import type { z } from 'zod';
import { buttonSchema } from './components/atoms/Button/Button.schema';
import { checkboxSchema } from './components/atoms/Checkbox/Checkbox.schema';
import { iconButtonSchema } from './components/atoms/IconButton/IconButton.schema';
import { inputSchema } from './components/atoms/Input/Input.schema';
import { labelSchema } from './components/atoms/Label/Label.schema';
import { radioSchema } from './components/atoms/Radio/Radio.schema';
import { switchSchema } from './components/atoms/Switch/Switch.schema';
import { textareaSchema } from './components/atoms/Textarea/Textarea.schema';
import { avatarSchema } from './components/atoms/Avatar/Avatar.schema';
import { badgeSchema } from './components/atoms/Badge/Badge.schema';
import { headingSchema } from './components/atoms/Heading/Heading.schema';
import { iconSchema } from './components/atoms/Icon/Icon.schema';
import { linkSchema } from './components/atoms/Link/Link.schema';
import { separatorSchema } from './components/atoms/Separator/Separator.schema';
import { spinnerSchema } from './components/atoms/Spinner/Spinner.schema';
import { textSchema } from './components/atoms/Text/Text.schema';
import { formFieldSchema } from './components/molecules/FormField/FormField.schema';
import { radioGroupSchema } from './components/molecules/RadioGroup/RadioGroup.schema';
import { selectSchema } from './components/molecules/Select/Select.schema';
import { boxSchema } from './components/primitives/Box/Box.schema';
import { containerSchema } from './components/primitives/Container/Container.schema';
import { gridSchema } from './components/primitives/Grid/Grid.schema';
import { inlineSchema } from './components/primitives/Inline/Inline.schema';
import { stackSchema } from './components/primitives/Stack/Stack.schema';
import { themeRootSchema } from './components/primitives/ThemeRoot/ThemeRoot.schema';
import { visuallyHiddenSchema } from './components/primitives/VisuallyHidden/VisuallyHidden.schema';

export type AtomicLayer = 'primitives' | 'atoms' | 'molecules' | 'organisms';

export interface ComponentSchemaEntry {
  layer: AtomicLayer;
  /** Serialisable props: allowed values, defaults and descriptions. */
  schema: z.ZodObject;
}

/**
 * Props schema of every component, by name. Storybook controls are generated from these; in M6
 * the generative-UI manifest is too. Import from `@ds/react/schemas` (kept out of the main entry,
 * so apps do not load Zod).
 */
export const componentSchemas = {
  Button: { layer: 'atoms', schema: buttonSchema },
  Checkbox: { layer: 'atoms', schema: checkboxSchema },
  IconButton: { layer: 'atoms', schema: iconButtonSchema },
  Input: { layer: 'atoms', schema: inputSchema },
  Label: { layer: 'atoms', schema: labelSchema },
  Radio: { layer: 'atoms', schema: radioSchema },
  Switch: { layer: 'atoms', schema: switchSchema },
  Textarea: { layer: 'atoms', schema: textareaSchema },
  Avatar: { layer: 'atoms', schema: avatarSchema },
  Badge: { layer: 'atoms', schema: badgeSchema },
  Heading: { layer: 'atoms', schema: headingSchema },
  Icon: { layer: 'atoms', schema: iconSchema },
  Link: { layer: 'atoms', schema: linkSchema },
  Separator: { layer: 'atoms', schema: separatorSchema },
  Spinner: { layer: 'atoms', schema: spinnerSchema },
  Text: { layer: 'atoms', schema: textSchema },
  FormField: { layer: 'molecules', schema: formFieldSchema },
  RadioGroup: { layer: 'molecules', schema: radioGroupSchema },
  Select: { layer: 'molecules', schema: selectSchema },
  Box: { layer: 'primitives', schema: boxSchema },
  Container: { layer: 'primitives', schema: containerSchema },
  Grid: { layer: 'primitives', schema: gridSchema },
  Inline: { layer: 'primitives', schema: inlineSchema },
  Stack: { layer: 'primitives', schema: stackSchema },
  ThemeRoot: { layer: 'primitives', schema: themeRootSchema },
  VisuallyHidden: { layer: 'primitives', schema: visuallyHiddenSchema },
} as const satisfies Record<string, ComponentSchemaEntry>;

export type ComponentName = keyof typeof componentSchemas;

export {
  buttonSchema,
  checkboxSchema,
  iconButtonSchema,
  inputSchema,
  labelSchema,
  radioSchema,
  switchSchema,
  textareaSchema,
  avatarSchema,
  badgeSchema,
  headingSchema,
  iconSchema,
  linkSchema,
  separatorSchema,
  spinnerSchema,
  textSchema,
  formFieldSchema,
  radioGroupSchema,
  selectSchema,
  boxSchema,
  containerSchema,
  gridSchema,
  inlineSchema,
  stackSchema,
  themeRootSchema,
  visuallyHiddenSchema,
};
