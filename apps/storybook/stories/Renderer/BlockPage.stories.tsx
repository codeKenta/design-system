import { BlockPage, type BlockPageProps, type Page, type PageIssue } from '@ds/blocks/render';
import { Alert, Container, Stack } from '@ds/react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect, fn, within } from 'storybook/test';

/** A layout as a model might plan it before writing copy: blocks and options only. */
const layout: Page = {
  blocks: [
    { block: 'HeroSplit', props: { mediaShape: 'rounded' } },
    { block: 'FeatureCards', props: { columns: 4, cards: [{}, {}, {}, {}], background: 'subtle' } },
    { block: 'FeatureSplit' },
    {
      block: 'FeatureSplit',
      props: { mediaPosition: 'start', ratio: 'square', spaceBefore: 'none' },
    },
    { block: 'HeroFull', props: { headingAs: 'h2', overlay: 'scrim', height: 'md' } },
  ],
};

/** Shows the issues in an Alert when the page is invalid, the way a test chat would. */
function Playground(props: BlockPageProps) {
  const [issues, setIssues] = useState<PageIssue[]>([]);
  return (
    <BlockPage
      {...props}
      onInvalid={(found) => {
        setIssues(found);
        props.onInvalid?.(found);
      }}
      fallback={
        <Container size="lg">
          <Alert tone="danger" title="This page is not valid">
            <Stack as="ul" gap="2xs">
              {issues.map((issue) => (
                <li key={`${issue.path}:${issue.message}`}>
                  <code>{issue.path}</code> {issue.message}
                </li>
              ))}
            </Stack>
          </Alert>
        </Container>
      }
    />
  );
}

const meta = {
  title: 'Renderer/BlockPage',
  component: BlockPage,
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'Renders a page of blocks, `{ blocks: [{ block, props }] }`, after validating it against the block manifest. With `placeholders`, missing copy and images come from each block’s mock, so a layout can be previewed before it has copy. Edit `page` to try it; see docs/BLOCKS.md for the format.',
      },
    },
  },
  args: { page: layout, placeholders: true, onInvalid: fn() },
  argTypes: {
    page: { control: 'object', description: 'The page.' },
    placeholders: { control: 'boolean', description: 'Fill missing copy from the mocks.' },
    linkComponent: { control: false, description: 'Router link component.' },
    onInvalid: { description: 'Called with the issues when the page is invalid.' },
    fallback: { control: false, description: 'Shown instead of an invalid page.' },
  },
  render: (props: BlockPageProps) => <Playground {...props} />,
} satisfies Meta<typeof BlockPage>;

export default meta;
type Story = StoryObj<typeof meta>;

/** A copy-less layout previewed with placeholder copy and images: five blocks, one h1. */
export const LayoutPreview: Story = {
  tags: ['block'],
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getAllByRole('heading', { level: 1 })).toHaveLength(1);
    await expect(canvas.getAllByRole('region')).toHaveLength(5);
    await expect(args.onInvalid).not.toHaveBeenCalled();
  },
};

/** The same layout without placeholders is invalid: the issues say what each block lacks. */
export const Invalid: Story = {
  args: {
    placeholders: false,
    page: {
      blocks: [
        { block: 'HeroSplit', props: { heading: 'Furniture made to last' } },
        { block: 'Carousel' },
        { block: 'HeroFull', props: { heading: 'Winter sale', image: { src: '/a.jpg', alt: '' } } },
      ],
    },
  },
  play: async ({ args, canvasElement }) => {
    const alert = await within(canvasElement).findByText('This page is not valid');
    const list = canvasElement.querySelector('ul');
    await expect(alert).toBeVisible();
    await expect(list).toHaveTextContent('$.blocks[0].props.image');
    await expect(list).toHaveTextContent('$.blocks[1].block');
    await expect(list).toHaveTextContent('$.blocks[2].props.headingAs');
    await expect(args.onInvalid).toHaveBeenCalled();
  },
};
