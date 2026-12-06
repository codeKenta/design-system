import { Alert, Stack } from '@ds/react';
import { UiTree, type TreeIssue, type UiNode, type UiTreeProps } from '@ds/react/render';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { ArrowRight, Search } from 'lucide-react';
import { useState } from 'react';
import { expect, fn, userEvent, within } from 'storybook/test';

/** Icons the trees in these stories may use. Apps pass their own allowlist (or all of lucide). */
const icons = { ArrowRight, Search };

const signup: UiNode = {
  component: 'Card',
  props: { title: 'Create your account', headingAs: 'h2', description: 'Free for 30 days.' },
  children: [
    {
      component: 'Stack',
      props: { gap: 'md' },
      children: [
        {
          component: 'FormField',
          props: { label: 'Email', hint: 'We never share it.', required: true },
          children: [
            { component: 'Input', props: { type: 'email' }, actions: { onChange: 'email' } },
          ],
        },
        {
          component: 'RadioGroup',
          props: {
            legend: 'Plan',
            name: 'plan',
            defaultValue: 'team',
            options: [
              { value: 'solo', label: 'Solo' },
              { value: 'team', label: 'Team' },
            ],
          },
          actions: { onValueChange: 'plan' },
        },
        {
          component: 'Switch',
          props: { label: 'Product news by email' },
          actions: { onChange: 'newsletter' },
        },
      ],
    },
  ],
  slots: {
    footer: [
      {
        component: 'Button',
        props: { iconEnd: 'ArrowRight' },
        children: ['Create account'],
        actions: { onClick: 'create-account' },
      },
    ],
  },
};

/** Shows the issues in an Alert when the tree is invalid, the way a test chat would. */
function Playground(props: UiTreeProps) {
  const [issues, setIssues] = useState<TreeIssue[]>([]);
  return (
    <UiTree
      {...props}
      onInvalid={(found) => {
        setIssues(found);
        props.onInvalid?.(found);
      }}
      fallback={
        <Alert tone="danger" title="This tree is not valid">
          <Stack as="ul" gap="2xs">
            {issues.map((issue) => (
              <li key={`${issue.path}:${issue.message}`}>
                <code>{issue.path}</code> {issue.message}
              </li>
            ))}
          </Stack>
        </Alert>
      }
    />
  );
}

const meta = {
  title: 'Renderer/UiTree',
  component: UiTree,
  parameters: {
    docs: {
      description: {
        component:
          'Renders a JSON UI tree, e.g. written by a model, after validating it against the manifest. Events with `actions` call `onAction` with a JSON-safe payload (see the Actions panel). Edit `tree` to try it; see docs/MANIFEST.md for the format.',
      },
    },
  },
  args: { tree: signup, icons, onAction: fn(), onInvalid: fn() },
  argTypes: {
    tree: { control: 'object', description: 'The UI tree.' },
    icons: { control: false, description: 'Icons the tree may use, by lucide name.' },
    onAction: { description: 'Called when an event with an action fires.' },
    onInvalid: { description: 'Called with the issues when the tree is invalid.' },
    fallback: { control: false, description: 'Shown instead of an invalid tree.' },
  },
  render: (props: UiTreeProps) => <Playground {...props} />,
} satisfies Meta<typeof UiTree>;

export default meta;
type Story = StoryObj<typeof meta>;

/** A sign-up card from a tree. Typing, choosing and pressing the button each call onAction. */
export const Default: Story = {
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.type(canvas.getByRole('textbox', { name: /Email/ }), 'ada@example.com');
    await userEvent.click(canvas.getByRole('radio', { name: 'Solo' }));
    await userEvent.click(canvas.getByRole('button', { name: 'Create account' }));
    await expect(args.onAction).toHaveBeenLastCalledWith(
      expect.objectContaining({
        action: 'create-account',
        event: 'onClick',
        path: '$.slots.footer[0]',
      }),
    );
    await expect(args.onAction).toHaveBeenCalledWith(
      expect.objectContaining({ action: 'plan', payload: 'solo' }),
    );
  },
};

/** An invalid tree is not rendered; the issues say what to fix, with paths. */
export const Invalid: Story = {
  args: {
    tree: {
      component: 'Card',
      props: { title: 'Pricing', headingAs: 'h7' },
      children: [{ component: 'Tab', props: { value: 'monthly' }, children: ['Monthly'] }],
      slots: {
        footer: [{ component: 'Button', children: ['Buy'], style: {} }],
      },
    },
  },
  play: async ({ args, canvasElement }) => {
    await expect(args.onInvalid).toHaveBeenCalled();
    await expect(within(canvasElement).getByText('This tree is not valid')).toBeVisible();
  },
};
