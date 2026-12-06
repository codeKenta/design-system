import { Button, Card, Grid, Text, type CardProps } from '@ds/react';
import { cardSchema } from '@ds/react/schemas';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, within } from 'storybook/test';
import { controlsFromSchema } from '../../.storybook/schema-controls';
import { cardMock } from '@ds/react/mocks';

const { args, argTypes } = controlsFromSchema(cardSchema);

const meta = {
  title: 'Components/Molecules/Card',
  component: Card,
  parameters: { docs: { description: { component: cardSchema.description ?? '' } } },
  args: {
    ...args,
    as: 'article',
    title: cardMock.title,
    headingAs: 'h3',
    description: cardMock.description,
    children: <Text>{cardMock.children}</Text>,
    footer: (
      <>
        <Button variant="solid" tone="primary">
          Choose plan
        </Button>
        <Button variant="ghost" tone="neutral">
          Compare plans
        </Button>
      </>
    ),
  } as Partial<CardProps>,
  argTypes: {
    ...argTypes,
    children: {
      control: false,
      description: 'Body content.',
      table: { type: { summary: 'ReactNode' } },
    },
    footer: {
      control: false,
      description: 'Actions at the bottom, e.g. Buttons or Links.',
      table: { type: { summary: 'ReactNode' } },
    },
  },
  render: (props: CardProps) => <Card {...props} />,
} satisfies Meta<typeof Card>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Public story: a raised card with title (an h3 here), description, body and actions. */
export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('heading', { level: 3, name: 'Team plan' })).toBeVisible();
    await expect(canvas.getByRole('article')).toBeVisible();
  },
};

/** Variants: raised, outlined and sunken each use their own surface colour. */
export const Variants: Story = {
  render: (props: CardProps) => (
    <Grid columns={{ base: 1, md: 3 }} gap="md">
      <Card {...props} variant="raised" title="Raised" headingAs="h3" />
      <Card {...props} variant="outlined" title="Outlined" headingAs="h3" />
      <Card {...props} variant="sunken" title="Sunken" headingAs="h3" />
    </Grid>
  ),
};
