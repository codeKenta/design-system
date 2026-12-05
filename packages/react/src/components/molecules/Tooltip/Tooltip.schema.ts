import { z } from 'zod';
import { TOOLTIP_ALIGNS, TOOLTIP_SIDES, tooltipDefaults } from './Tooltip.props';

export const tooltipSchema = z
  .object({
    content: z
      .string()
      .describe(
        "Short extra description of the trigger, read after its name. Never the only place for essential information, and never a repeat of the trigger's own label.",
      ),
    side: z
      .enum(TOOLTIP_SIDES)
      .default(tooltipDefaults.side)
      .describe('Preferred side of the trigger. It flips when there is no room.'),
    align: z
      .enum(TOOLTIP_ALIGNS)
      .default(tooltipDefaults.align)
      .describe('Alignment along that side.'),
    delay: z
      .number()
      .int()
      .min(0)
      .max(2000)
      .default(tooltipDefaults.delay)
      .describe('Milliseconds of hover before it opens. Keyboard focus opens it at once.'),
    defaultOpen: z
      .boolean()
      .default(false)
      .describe('Open on first render (uncontrolled). Use `open` + `onOpenChange` to control it.'),
  })
  .describe(
    'A short description that appears on hover or keyboard focus of its trigger. It stays open while hovered, closes with Escape (WCAG 1.4.13) and is linked to the trigger with `aria-describedby`. The trigger must be focusable: wrap a Button, IconButton or Link.',
  );

export type TooltipOwnProps = z.input<typeof tooltipSchema>;
