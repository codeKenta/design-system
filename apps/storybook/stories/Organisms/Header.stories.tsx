import { Button, Header, IconButton, type HeaderProps } from '@ds/react';
import { headerSchema } from '@ds/react/schemas';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Search } from 'lucide-react';
import { expect, userEvent, within } from 'storybook/test';
import { controlsFromSchema } from '../../.storybook/schema-controls';

const { args, argTypes } = controlsFromSchema(headerSchema);

const meta = {
  title: 'Components/Organisms/Header',
  component: Header,
  parameters: {
    layout: 'fullscreen',
    docs: { description: { component: headerSchema.description ?? '' } },
  },
  args: {
    ...args,
    title: 'Northwind',
    homeHref: '#',
    navLabel: 'Main',
    menuLabel: 'Menu',
    items: [
      { label: 'Products', href: '#products' },
      { label: 'Pricing', href: '#pricing', current: true },
      { label: 'Docs', href: '#docs' },
      { label: 'Blog', href: '#blog' },
    ],
    actions: (
      <>
        <IconButton icon={Search} label="Search" />
        <Button size="sm">Sign in</Button>
      </>
    ),
  } as Partial<HeaderProps>,
  argTypes: {
    ...argTypes,
    logo: {
      control: false,
      description: 'Logo before the title; decorative, the title is its text alternative.',
      table: { type: { summary: 'ReactNode' } },
    },
    actions: {
      control: false,
      description: 'Controls at the end, such as a Button or IconButton.',
      table: { type: { summary: 'ReactNode' } },
    },
    linkComponent: {
      control: false,
      description: "Link component for the title and items, e.g. a router's Link.",
      table: { type: { summary: 'ComponentType' } },
    },
  },
  render: (props: HeaderProps) => <Header {...props} />,
} satisfies Meta<typeof Header>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Public story, wide: links inline, the current one marked. Tab order follows the bar. */
export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.tab();
    await expect(canvas.getByRole('link', { name: 'Northwind' })).toHaveFocus();
    await userEvent.tab();
    await expect(canvas.getByRole('link', { name: 'Products' })).toHaveFocus();
    await expect(canvas.getByRole('link', { name: 'Pricing' })).toHaveAttribute(
      'aria-current',
      'page',
    );
    // Hidden elements have no accessible name, so find the menu button by its state attribute.
    await expect(canvasElement.querySelector('button[aria-expanded]')).not.toBeVisible();
  },
};

/**
 * Narrow (a 22rem container): the links move behind the menu button. Enter opens the panel, Tab
 * moves into it, Escape closes it and returns focus to the button; the story ends open.
 */
export const Narrow: Story = {
  render: (props: HeaderProps) => (
    <div style={{ maxInlineSize: '22rem' }}>
      <Header {...props} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const toggle = canvas.getByRole('button', { name: 'Menu' });
    await expect(canvasElement.querySelector('a[href="#products"]')).not.toBeVisible();
    await userEvent.tab();
    await userEvent.tab();
    await expect(toggle).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await expect(toggle).toHaveAttribute('aria-expanded', 'true');
    await userEvent.tab();
    await expect(canvas.getByRole('link', { name: 'Products' })).toHaveFocus();
    await userEvent.keyboard('{Escape}');
    await expect(toggle).toHaveFocus();
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await userEvent.keyboard('{Enter}');
  },
};
