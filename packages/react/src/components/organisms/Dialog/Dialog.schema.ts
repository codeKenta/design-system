import { z } from 'zod';
import { DIALOG_HEADING_LEVELS, DIALOG_SIZES, dialogDefaults } from './Dialog.props';

export const dialogSchema = z
  .object({
    title: z.string().describe('Heading of the dialog. It is also its accessible name. Required.'),
    headingAs: z
      .enum(DIALOG_HEADING_LEVELS)
      .default(dialogDefaults.headingAs)
      .describe('Heading level of the title. The visual size stays the same.'),
    description: z
      .string()
      .optional()
      .describe(
        'One sentence under the title, read when the dialog opens (`aria-describedby`). Leave it out when the body speaks for itself.',
      ),
    closeLabel: z
      .string()
      .describe('Accessible name of the close button in the corner, e.g. "Close". Required.'),
    size: z
      .enum(DIALOG_SIZES)
      .default(dialogDefaults.size)
      .describe(
        'Largest width. On narrow screens the dialog fills the width, less a margin, at every size.',
      ),
    defaultOpen: z
      .boolean()
      .default(false)
      .describe('Open on first render (uncontrolled). Use `open` + `onOpenChange` to control it.'),
  })
  .describe(
    'A modal window over the page for a short task or decision. Focus moves into it and stays there; Escape, the close button or a click outside closes it, and focus returns to the element that opened it. The page behind is inert. Put actions in `footer` and wrap the one that cancels in DialogClose.',
  );

export const dialogCloseSchema = z
  .object({})
  .describe('Makes its one child, usually a Cancel Button, close the surrounding Dialog.');

export type DialogOwnProps = z.input<typeof dialogSchema>;
