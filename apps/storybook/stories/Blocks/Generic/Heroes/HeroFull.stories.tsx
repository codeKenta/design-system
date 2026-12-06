import { HeroFull, type HeroFullProps } from '@ds/blocks/generic';
import { heroFullMock } from '@ds/blocks/mocks';
import { heroFullSchema } from '@ds/blocks/schemas';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, within } from 'storybook/test';
import { controlsFromSchema } from '../../../../.storybook/schema-controls';

const { args, argTypes } = controlsFromSchema(heroFullSchema);

const meta = {
  title: 'Blocks/Generic/Heroes/HeroFull',
  component: HeroFull,
  tags: ['block'],
  parameters: {
    layout: 'fullscreen',
    docs: { description: { component: heroFullSchema.description ?? '' } },
  },
  args: { ...args, ...heroFullMock } as HeroFullProps,
  argTypes: {
    ...argTypes,
    linkComponent: {
      control: false,
      description: 'Router link component for the actions (e.g. Next.js Link); `<a>` by default.',
      table: { type: { summary: 'ComponentType' } },
    },
  },
  render: (props: HeroFullProps) => <HeroFull {...props} />,
} satisfies Meta<typeof HeroFull>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Public story: the text on a panel over the image, which stays fully visible. */
export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByRole('heading', { level: 1, name: heroFullMock.heading }),
    ).toBeVisible();
    await expect(canvas.getAllByRole('link')).toHaveLength(2);
  },
};

/**
 * Scrim: the image is dimmed with the inverse surface and the text sits on it. The focus ring
 * switches to the inverse text colour, so it stays visible on the scrim.
 */
export const Scrim: Story = {
  args: { overlay: 'scrim' },
  play: async ({ canvasElement }) => {
    const link = within(canvasElement).getAllByRole('link')[0];
    link?.focus();
    await expect(link).toHaveFocus();
  },
};

/** Aligned to the inline start, at the smaller height. */
export const StartAligned: Story = { args: { overlay: 'scrim', align: 'start', height: 'md' } };
