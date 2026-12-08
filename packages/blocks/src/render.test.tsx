import { render, screen, within } from '@testing-library/react';
import type { ReactNode } from 'react';
import { blockManifest } from './manifest';
import { blockMocks, featureCardsMock, heroSplitMock } from './mocks';
import { BlockPage, fillFromMock, renderPage, validatePage, withPlaceholders } from './render';

const page = {
  blocks: [
    { block: 'HeroSplit', props: heroSplitMock },
    { block: 'FeatureCards', props: featureCardsMock, key: 'why' },
  ],
};

describe('validatePage', () => {
  it('accepts a valid page', () => {
    expect(validatePage(page)).toEqual({ valid: true, issues: [] });
  });

  it('reports the shape, unknown blocks and keys, and props issues with paths', () => {
    expect(validatePage([]).issues[0]?.path).toBe('$');
    const { issues } = validatePage({
      title: 'x',
      blocks: [
        { block: 'Carousel' },
        { block: 'HeroSplit', props: { ...heroSplitMock, mediaShape: 'blob', colour: 'red' } },
        { block: 'SectionHeading', props: { heading: 'A' }, key: 'a', extra: 1 },
        { block: 'SectionHeading', props: { heading: 'B' }, key: 'a' },
      ],
    });
    const paths = issues.map((i) => i.path);
    expect(paths).toEqual([
      '$.title',
      '$.blocks[0].block',
      '$.blocks[1].props.mediaShape',
      '$.blocks[1].props',
      '$.blocks[2].extra',
      '$.blocks[3].key',
    ]);
    expect(issues[1]?.message).toMatch(/Use one of: HeroSplit, HeroFull,/);
    expect(issues[3]?.message).toMatch(/colour/);
  });

  it('allows one h1 per page and says how to fix a second', () => {
    const { issues } = validatePage({
      blocks: [
        { block: 'HeroSplit', props: heroSplitMock },
        { block: 'HeroFull', props: blockMocks.HeroFull },
      ],
    });
    expect(issues).toEqual([
      { path: '$.blocks[1].props.headingAs', message: expect.stringMatching(/"h2"/) as string },
    ]);
  });

  it('rejects an empty page', () => {
    expect(validatePage({ blocks: [] }).issues[0]?.message).toMatch(/at least one block/);
  });
});

describe('placeholders', () => {
  it('fills missing keys and array items from the mock; given values win', () => {
    expect(
      fillFromMock(
        { a: 'given', list: [{}, { x: 'mine' }, {}] },
        {
          a: 'mock',
          b: 'mock',
          list: [
            { x: '1', y: 'y1' },
            { x: '2', y: 'y2' },
          ],
        },
      ),
    ).toEqual({
      a: 'given',
      b: 'mock',
      list: [
        { x: '1', y: 'y1' },
        { x: 'mine', y: 'y2' },
        { x: '1', y: 'y1' },
      ],
    });
  });

  it('matches rich-text items by type', () => {
    const filled = withPlaceholders({
      blocks: [{ block: 'RichText', props: { content: [{ type: 'quote' }, { type: 'list' }] } }],
    });
    const content = filled.blocks[0]?.props?.content as {
      type: string;
      text?: string;
      items?: string[];
    }[];
    expect(content[0]?.type).toBe('quote');
    expect(content[0]?.text).toBeTruthy();
    expect(content[1]?.items?.length).toBeGreaterThan(0);
  });

  it('turns a copy-less layout into a valid page', () => {
    const layout = {
      blocks: [
        { block: 'HeroSplit', props: { mediaPosition: 'start' } },
        { block: 'FeatureCards', props: { columns: 4, cards: [{}, {}, {}, {}] } },
        { block: 'FeatureSplit' },
      ],
    };
    expect(validatePage(layout).valid).toBe(false);
    const filled = withPlaceholders(layout);
    expect(validatePage(filled)).toEqual({ valid: true, issues: [] });
    expect(filled.blocks[0]?.props?.mediaPosition).toBe('start');
  });
});

describe('renderPage and BlockPage', () => {
  it('renders the blocks in order', () => {
    const { element, issues } = renderPage(page);
    expect(issues).toEqual([]);
    render(element);
    const regions = screen.getAllByRole('region');
    expect(regions).toHaveLength(2);
    expect(within(regions[0] as HTMLElement).getByRole('heading', { level: 1 }).textContent).toBe(
      heroSplitMock.heading,
    );
  });

  it('renders nothing for an invalid page', () => {
    expect(renderPage({ blocks: [{ block: 'Nope' }] }).element).toBeNull();
  });

  it('previews a layout with placeholders, and passes linkComponent to blocks with links', () => {
    const RouterLink = ({ href, children, ...rest }: { href: string; children?: ReactNode }) => (
      <a href={href} data-router="" {...rest}>
        {children}
      </a>
    );
    render(
      <BlockPage
        page={{ blocks: [{ block: 'FeatureCards', props: { cards: [{}, {}] } }] }}
        placeholders
        linkComponent={RouterLink}
      />,
    );
    const items = screen.getAllByRole('listitem');
    expect(items).toHaveLength(2);
    for (const link of screen.getAllByRole('link'))
      expect(link.hasAttribute('data-router')).toBe(true);
  });

  it('shows the fallback and reports issues', () => {
    const onInvalid = vi.fn();
    render(<BlockPage page={{ blocks: [] }} fallback={<p>Invalid</p>} onInvalid={onInvalid} />);
    expect(screen.getByText('Invalid')).toBeTruthy();
    expect(onInvalid).toHaveBeenCalledWith([expect.objectContaining({ path: '$.blocks' })]);
  });
});

describe('manifest page format', () => {
  it('describes the format with an example that validates once filled', () => {
    expect(blockManifest.page.description).toMatch(/"blocks"/);
    expect(validatePage(withPlaceholders(blockManifest.page.example)).issues).toEqual([]);
  });
});
