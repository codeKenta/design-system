import { z } from 'zod';
import { VISUALLY_HIDDEN_ELEMENTS, visuallyHiddenDefaults } from './VisuallyHidden.props';

export const visuallyHiddenSchema = z
  .object({
    as: z
      .enum(VISUALLY_HIDDEN_ELEMENTS)
      .default(visuallyHiddenDefaults.as)
      .describe('Element to render. Use `div` when wrapping block content.'),
  })
  .describe('Hides content visually while keeping it available to assistive technology.');

export type VisuallyHiddenOwnProps = z.input<typeof visuallyHiddenSchema>;
