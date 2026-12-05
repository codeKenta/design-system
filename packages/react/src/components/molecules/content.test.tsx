import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ReactNode } from 'react';
import { Alert } from './Alert';
import { Breadcrumb } from './Breadcrumb';
import { Card } from './Card';
import { Tab, TabList, TabPanel, Tabs } from './Tabs';

describe('Card', () => {
  it('renders the title at the chosen level, with body and footer', () => {
    render(
      <Card as="article" title="Pro plan" headingAs="h3" description="For teams" footer="Footer">
        Body
      </Card>,
    );
    expect(screen.getByRole('heading', { level: 3, name: 'Pro plan' })).toBeTruthy();
    expect(screen.getByRole('article').textContent).toBe('Pro planFor teamsBodyFooter');
  });
});

describe('Alert', () => {
  it('is not a live region by default and has no heading without headingAs', () => {
    const { container } = render(<Alert title="Saved">Your changes are saved.</Alert>);
    expect(container.firstElementChild?.hasAttribute('role')).toBe(false);
    expect(screen.queryByRole('heading')).toBeNull();
  });

  it('maps live to status or alert and renders a heading when asked', () => {
    const { rerender } = render(
      <Alert live="polite" tone="success" title="Saved" headingAs="h2">
        Done
      </Alert>,
    );
    expect(screen.getByRole('status')).toBeTruthy();
    expect(screen.getByRole('heading', { level: 2, name: 'Saved' })).toBeTruthy();
    rerender(<Alert live="assertive">Connection lost</Alert>);
    expect(screen.getByRole('alert').textContent).toBe('Connection lost');
  });

  it('has a named dismiss button', async () => {
    const onDismiss = vi.fn();
    render(
      <Alert onDismiss={onDismiss} dismissLabel="Dismiss">
        Message
      </Alert>,
    );
    await userEvent.click(screen.getByRole('button', { name: 'Dismiss' }));
    expect(onDismiss).toHaveBeenCalledTimes(1);
  });
});

describe('Breadcrumb', () => {
  const items = [
    { label: 'Home', href: '/' },
    { label: 'Products', href: '/products' },
    { label: 'Chairs' },
  ];

  it('is a named nav with links and the current page last', () => {
    render(<Breadcrumb label="Breadcrumb" items={items} />);
    const nav = screen.getByRole('navigation', { name: 'Breadcrumb' });
    expect(nav.querySelectorAll('li')).toHaveLength(3);
    expect(screen.getAllByRole('link').map((a) => a.getAttribute('href'))).toEqual([
      '/',
      '/products',
    ]);
    expect(screen.getByText('Chairs').getAttribute('aria-current')).toBe('page');
    expect(nav.querySelectorAll('svg[aria-hidden="true"]')).toHaveLength(2);
  });

  it('renders items with a router link component', () => {
    const RouterLink = ({ href, children }: { href: string; children: ReactNode }) => (
      <a href={href} data-router="">
        {children}
      </a>
    );
    render(<Breadcrumb label="Breadcrumb" items={items} linkComponent={RouterLink} />);
    expect(screen.getByRole('link', { name: 'Home' }).hasAttribute('data-router')).toBe(true);
  });
});

describe('Tabs', () => {
  function Example() {
    return (
      <Tabs defaultValue="a">
        <TabList label="Settings">
          <Tab value="a">Profile</Tab>
          <Tab value="b" disabled>
            Billing
          </Tab>
          <Tab value="c">Security</Tab>
        </TabList>
        <TabPanel value="a">Profile panel</TabPanel>
        <TabPanel value="b">Billing panel</TabPanel>
        <TabPanel value="c">Security panel</TabPanel>
      </Tabs>
    );
  }

  it('names the list and moves with arrow keys, skipping disabled tabs', async () => {
    render(<Example />);
    expect(screen.getByRole('tablist', { name: 'Settings' })).toBeTruthy();
    expect(screen.getByRole('tabpanel').textContent).toBe('Profile panel');
    await userEvent.tab();
    expect(document.activeElement).toBe(screen.getByRole('tab', { name: 'Profile' }));
    await userEvent.keyboard('{ArrowRight}');
    expect(document.activeElement).toBe(screen.getByRole('tab', { name: 'Security' }));
    expect(screen.getByRole('tabpanel').textContent).toBe('Security panel');
  });
});
