import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Search } from 'lucide-react';
import { Avatar } from './Avatar';
import { Badge } from './Badge';
import { Heading } from './Heading';
import { Icon } from './Icon';
import { Link } from './Link';
import { Separator } from './Separator';
import { Spinner } from './Spinner';
import { Text } from './Text';

describe('Text and Heading', () => {
  it('renders the chosen elements', () => {
    render(
      <>
        <Heading as="h3" size="display">
          Title
        </Heading>
        <Text as="span">Body</Text>
      </>,
    );
    expect(screen.getByRole('heading', { level: 3, name: 'Title' })).toBeDefined();
    expect(screen.getByText('Body').tagName).toBe('SPAN');
  });
});

describe('Link', () => {
  it('is a focusable link with its text as name', async () => {
    render(<Link href="/docs">Documentation</Link>);
    await userEvent.tab();
    expect(screen.getByRole('link', { name: 'Documentation' }).getAttribute('href')).toBe('/docs');
    expect(document.activeElement).toBe(screen.getByRole('link'));
  });

  it('opens in a new tab safely and tells screen-reader users', () => {
    render(
      <Link href="https://example.com" openInNewTab newTabHint="opens in a new tab">
        Example
      </Link>,
    );
    const link = screen.getByRole('link', { name: 'Example opens in a new tab' });
    expect(link.getAttribute('target')).toBe('_blank');
    expect(link.getAttribute('rel')).toBe('noopener noreferrer');
  });

  it('styles a router link with asChild', () => {
    render(
      <Link asChild>
        <a href="/router">Router link</a>
      </Link>,
    );
    expect(screen.getByRole('link', { name: 'Router link' }).className).not.toBe('');
  });
});

describe('Icon', () => {
  it('is hidden when decorative and named when labelled', () => {
    const { container } = render(
      <>
        <Icon icon={Search} />
        <Icon icon={Search} label="Search" />
      </>,
    );
    expect(container.querySelectorAll('svg[aria-hidden="true"]')).toHaveLength(1);
    expect(screen.getByRole('img', { name: 'Search' })).toBeDefined();
  });
});

describe('Badge, Avatar, Spinner, Separator', () => {
  it('renders badge text', () => {
    render(<Badge tone="success">Paid</Badge>);
    expect(screen.getByText('Paid')).toBeDefined();
  });

  it('names an avatar by alt and hides decorative ones', () => {
    render(
      <>
        <Avatar alt="Ada Lovelace" fallback="AL" />
        <Avatar alt="" fallback="GH" data-testid="decorative" />
      </>,
    );
    expect(screen.getByRole('img', { name: 'Ada Lovelace' })).toBeDefined();
    expect(screen.getByTestId('decorative').getAttribute('aria-hidden')).toBe('true');
  });

  it('announces a spinner as a status with its label', () => {
    render(<Spinner label="Loading results" />);
    expect(screen.getByRole('status').textContent).toBe('Loading results');
  });

  it('exposes only meaningful separators', () => {
    render(
      <>
        <Separator />
        <Separator decorative={false} orientation="vertical" />
      </>,
    );
    const separators = screen.getAllByRole('separator');
    expect(separators).toHaveLength(1);
    expect(separators[0]?.getAttribute('aria-orientation')).toBe('vertical');
  });
});
