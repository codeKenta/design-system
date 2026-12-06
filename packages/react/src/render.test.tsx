import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ArrowRight, Search } from 'lucide-react';
import { renderTree, UiTree, type UiAction, type UiNode } from './render';

const icons = { ArrowRight, Search };

const signup: UiNode = {
  component: 'Card',
  props: { title: 'Sign up', headingAs: 'h2' },
  children: [
    {
      component: 'Stack',
      props: { gap: 'md' },
      children: [
        {
          component: 'FormField',
          props: { label: 'Email', hint: 'We never share it.' },
          children: [
            { component: 'Input', props: { type: 'email' }, actions: { onChange: 'email' } },
          ],
        },
        {
          component: 'Switch',
          props: { label: 'Newsletter' },
          actions: { onChange: 'newsletter' },
        },
        {
          component: 'Text',
          children: [
            'Read the ',
            { component: 'Link', props: { href: '/terms' }, children: ['terms'] },
            '.',
          ],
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

describe('renderTree', () => {
  it('renders a valid tree with wired form fields, slots, inline text and icons', () => {
    const { element, issues } = renderTree(signup, { icons });
    expect(issues).toEqual([]);
    render(element);
    expect(screen.getByRole('heading', { level: 2, name: 'Sign up' })).toBeTruthy();
    const email = screen.getByRole('textbox', { name: 'Email' });
    expect(email).toHaveProperty('type', 'email');
    expect(email.getAttribute('aria-describedby')).toBeTruthy();
    expect(screen.getByRole('link', { name: 'terms' }).closest('p')?.textContent).toBe(
      'Read the terms.',
    );
    expect(
      screen.getByRole('button', { name: 'Create account' }).querySelector('svg'),
    ).toBeTruthy();
  });

  it('calls onAction with the action name, path and a JSON-safe payload', async () => {
    const onAction = vi.fn<(action: UiAction) => void>();
    render(renderTree(signup, { icons, onAction }).element);
    await userEvent.type(screen.getByRole('textbox', { name: 'Email' }), 'a');
    await userEvent.click(screen.getByRole('switch', { name: 'Newsletter' }));
    await userEvent.click(screen.getByRole('button', { name: 'Create account' }));
    expect(onAction.mock.calls.map(([a]) => a)).toEqual([
      {
        action: 'email',
        event: 'onChange',
        component: 'Input',
        path: '$.children[0].children[0].children[0]',
        payload: { value: 'a' },
      },
      {
        action: 'newsletter',
        event: 'onChange',
        component: 'Switch',
        path: '$.children[0].children[1]',
        payload: { checked: true, value: 'on' },
      },
      {
        action: 'create-account',
        event: 'onClick',
        component: 'Button',
        path: '$.slots.footer[0]',
        payload: undefined,
      },
    ]);
    expect(() => JSON.stringify(onAction.mock.calls)).not.toThrow();
  });

  it('passes single elements where the manifest allows one, e.g. a Dialog trigger', async () => {
    const { element } = renderTree({
      component: 'Dialog',
      props: { title: 'Delete project?', closeLabel: 'Close' },
      children: ['It cannot be undone.'],
      slots: {
        trigger: [{ component: 'Button', children: ['Delete'] }],
        footer: [
          {
            component: 'DialogClose',
            children: [
              { component: 'Button', props: { variant: 'outline' }, children: ['Cancel'] },
            ],
          },
          { component: 'Button', props: { tone: 'danger' }, children: ['Delete project'] },
        ],
      },
    });
    render(element);
    await userEvent.click(screen.getByRole('button', { name: 'Delete' }));
    expect(screen.getByRole('dialog', { name: 'Delete project?' })).toBeTruthy();
    await userEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('passes the chosen value for value events', async () => {
    const onAction = vi.fn<(action: UiAction) => void>();
    render(
      renderTree(
        {
          component: 'RadioGroup',
          props: {
            legend: 'Plan',
            name: 'plan',
            options: [
              { value: 'free', label: 'Free' },
              { value: 'pro', label: 'Pro' },
            ],
          },
          actions: { onValueChange: 'plan' },
        },
        { onAction },
      ).element,
    );
    await userEvent.click(screen.getByRole('radio', { name: 'Pro' }));
    expect(onAction).toHaveBeenCalledWith(
      expect.objectContaining({ action: 'plan', payload: 'pro' }),
    );
  });

  it('renders nothing for invalid trees or unknown icons, and says why', () => {
    expect(
      renderTree({ component: 'Button', props: { tone: 'pink' }, children: ['x'] }),
    ).toMatchObject({
      element: null,
      issues: [{ path: '$.props.tone' }],
    });
    expect(renderTree({ component: 'Icon', props: { icon: 'Rocket' } }, { icons })).toEqual({
      element: null,
      issues: [{ path: '$.props.icon', message: 'Unknown icon "Rocket".' }],
    });
  });
});

describe('UiTree', () => {
  it('renders the fallback and reports issues for an invalid tree', async () => {
    const onInvalid = vi.fn();
    render(
      <UiTree tree={{ component: 'Nope' }} fallback="Could not show this" onInvalid={onInvalid} />,
    );
    expect(screen.getByText('Could not show this')).toBeTruthy();
    await waitFor(() => {
      expect(onInvalid).toHaveBeenCalledTimes(1);
    });
    expect(onInvalid.mock.calls[0]?.[0]).toEqual([
      { path: '$.component', message: 'Unknown component "Nope".' },
    ]);
  });

  it('renders a valid tree', () => {
    render(
      <UiTree tree={{ component: 'Badge', props: { tone: 'success' }, children: ['Paid'] }} />,
    );
    expect(screen.getByText('Paid')).toBeTruthy();
  });
});
