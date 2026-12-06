import { Box, Link, type LinkProps } from '@ds/react';
import { linkSchema } from '@ds/react/schemas';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, within } from 'storybook/test';
import { controlsFromSchema } from '../../.storybook/schema-controls';
import { linkMock } from '@ds/react/mocks';

const { args, argTypes } = controlsFromSchema(linkSchema);

const meta = {
  title: 'Components/Atoms/Link',
  component: Link,
  parameters: { docs: { description: { component: linkSchema.description ?? '' } } },
  args: {
    ...args,
    href: '#documentation',
    children: linkMock.children,
  } as Partial<LinkProps>,
  argTypes: {
    ...argTypes,
    children: {
      control: 'text',
      description: 'Link text: says where it goes.',
      table: { type: { summary: 'ReactNode' } },
    },
  },
  render: (props: LinkProps) => <Link {...props} />,
} satisfies Meta<typeof Link>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Public story. Keyboard: Tab moves focus to the link and shows the focus ring. */
export const Default: Story = {
  play: async ({ canvasElement }) => {
    const link = within(canvasElement).getByRole('link', { name: 'Read the documentation' });
    await userEvent.tab();
    await expect(link).toHaveFocus();
  },
};

/** Opens in a new tab: adds an icon and the screen-reader hint to the accessible name. */
export const NewTab: Story = {
  args: {
    openInNewTab: true,
    newTabHint: linkMock.newTabHint,
    href: 'https://example.com',
  },
  play: async ({ canvasElement }) => {
    await expect(
      within(canvasElement).getByRole('link', {
        name: 'Read the documentation opens in a new tab',
      }),
    ).toHaveAttribute('target', '_blank');
  },
};

/** `inherit` tone on an inverse surface: uses the inverse text colour, still underlined. */
export const OnInverse: Story = {
  args: { tone: 'inherit' },
  decorators: [
    (Story) => (
      <Box background="surfaceInverse" padding="lg">
        <Story />
      </Box>
    ),
  ],
};
