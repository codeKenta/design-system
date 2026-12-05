import { Breadcrumb, type BreadcrumbProps } from '@ds/react';
import { breadcrumbSchema } from '@ds/react/schemas';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, within } from 'storybook/test';
import { controlsFromSchema } from '../../.storybook/schema-controls';

const { args, argTypes } = controlsFromSchema(breadcrumbSchema);

const meta = {
  title: 'Components/Molecules/Breadcrumb',
  component: Breadcrumb,
  parameters: { docs: { description: { component: breadcrumbSchema.description ?? '' } } },
  args: {
    ...args,
    label: 'Breadcrumb',
    items: [
      { label: 'Home', href: '#' },
      { label: 'Furniture', href: '#' },
      { label: 'Chairs', href: '#' },
      { label: 'Oslo lounge chair' },
    ],
  } as Partial<BreadcrumbProps>,
  argTypes: {
    ...argTypes,
    linkComponent: {
      control: false,
      description:
        "Link component to render items with, e.g. a router's `Link`. Receives `href` and `children`.",
      table: { type: { summary: 'ComponentType<{ href; children }>' } },
    },
  },
  render: (props: BreadcrumbProps) => <Breadcrumb {...props} />,
} satisfies Meta<typeof Breadcrumb>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Public story. Links in muted text; the current page is bold and marked `aria-current="page"`. */
export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('navigation', { name: 'Breadcrumb' })).toBeVisible();
    await expect(canvas.getAllByRole('link')).toHaveLength(3);
    await expect(canvas.getByText('Oslo lounge chair')).toHaveAttribute('aria-current', 'page');
  },
};
