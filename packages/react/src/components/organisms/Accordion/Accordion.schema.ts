import { z } from 'zod';
import { ACCORDION_HEADING_LEVELS, ACCORDION_TYPES, accordionDefaults } from './Accordion.props';

export const accordionSchema = z
  .object({
    headingAs: z
      .enum(ACCORDION_HEADING_LEVELS)
      .describe(
        "Heading level of every item's title, to fit the page outline. Required. The visual size stays the same.",
      ),
    type: z
      .enum(ACCORDION_TYPES)
      .default(accordionDefaults.type)
      .describe(
        '`single`: opening an item closes the others. `multiple`: items open independently.',
      ),
    collapsible: z
      .boolean()
      .default(accordionDefaults.collapsible)
      .describe('With `single`: the open item can be closed again, leaving none open.'),
    defaultValue: z
      .union([z.string(), z.array(z.string())])
      .optional()
      .describe(
        'Item(s) open on first render (uncontrolled): a value with `single`, a list with `multiple`. Use `value` + `onValueChange` to control it.',
      ),
  })
  .describe(
    'Sections that expand and collapse under their titles. Each title is a heading with a button inside (`aria-expanded`, `aria-controls`). Tab moves between the buttons; Enter or Space opens one; Up and Down Arrow, Home and End move between them. Compose with AccordionItem.',
  );

export const accordionItemSchema = z
  .object({
    value: z.string().describe('Identifies the item in `defaultValue` and `value`.'),
    title: z.string().describe('Text of the heading button.'),
    disabled: z.boolean().default(false).describe('The item cannot be opened or closed.'),
  })
  .describe('One section of an Accordion: a heading button (`title`) and the content it shows.');

export type AccordionOwnProps = z.input<typeof accordionSchema>;
export type AccordionItemOwnProps = z.input<typeof accordionItemSchema>;
