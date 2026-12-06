import { Accordion, AccordionItem, type AccordionProps } from '@ds/react';
import { accordionSchema } from '@ds/react/schemas';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, within } from 'storybook/test';
import { controlsFromSchema } from '../../.storybook/schema-controls';
import { accordionItemMock } from '@ds/react/mocks';

const { args, argTypes } = controlsFromSchema(accordionSchema);

const meta = {
  title: 'Components/Organisms/Accordion',
  component: Accordion,
  parameters: { docs: { description: { component: accordionSchema.description ?? '' } } },
  args: { ...args, headingAs: 'h3', defaultValue: 'shipping' } as Partial<AccordionProps>,
  argTypes: {
    ...argTypes,
    children: {
      control: false,
      description: 'AccordionItems: `value`, `title`, `disabled?` and the content.',
      table: { type: { summary: 'ReactNode' } },
    },
    onValueChange: {
      description: 'Called with the open item (`single`) or items (`multiple`).',
      table: { type: { summary: '(value: string | string[]) => void' } },
    },
  },
  render: (props: AccordionProps) => (
    <Accordion {...props}>
      <AccordionItem value="shipping" title={accordionItemMock.title}>
        {accordionItemMock.children}
      </AccordionItem>
      <AccordionItem value="returns" title="Can I return an item?">
        Yes, within 30 days, in its original packaging. Returns are free.
      </AccordionItem>
      <AccordionItem value="warranty" title="Is there a warranty?" disabled>
        Two years on all furniture.
      </AccordionItem>
    </Accordion>
  ),
} satisfies Meta<typeof Accordion>;

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * Public story: one item open, one disabled. Keyboard: Tab reaches the first button, Down Arrow
 * moves to the next (skipping disabled ones), Enter opens it and closes the other.
 */
export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const shipping = canvas.getByRole('button', { name: 'How long does shipping take?' });
    const returns = canvas.getByRole('button', { name: 'Can I return an item?' });
    await expect(canvas.getAllByRole('heading', { level: 3 })).toHaveLength(3);
    await userEvent.tab();
    await expect(shipping).toHaveFocus();
    await userEvent.keyboard('{ArrowDown}');
    await expect(returns).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await expect(returns).toHaveAttribute('aria-expanded', 'true');
    await expect(shipping).toHaveAttribute('aria-expanded', 'false');
    await userEvent.keyboard('{ArrowDown}');
    await expect(shipping).toHaveFocus();
  },
};
