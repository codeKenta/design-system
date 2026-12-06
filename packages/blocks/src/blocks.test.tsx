import { render, screen, within } from '@testing-library/react';
import { genericSuite, HeroFull, HeroSplit, MediaGrid, RichText, SectionHeading } from './generic';
import { heroSplitSchema } from './schemas';
import {
  heroFullMock,
  heroSplitMock,
  mediaGridMock,
  richTextMock,
  sectionHeadingMock,
} from './mocks';

describe('HeroSplit', () => {
  it('is a region named by its h1, with the lead text, link buttons and image', () => {
    render(<HeroSplit {...heroSplitMock} />);
    const region = screen.getByRole('region', { name: heroSplitMock.heading });
    expect(within(region).getByRole('heading', { level: 1 })).toBeTruthy();
    expect(within(region).getByText(heroSplitMock.text)).toBeTruthy();
    expect(within(region).getByText(heroSplitMock.eyebrow)).toBeTruthy();
    const links = within(region).getAllByRole('link');
    expect(links.map((l) => [l.textContent, l.getAttribute('href')])).toEqual(
      heroSplitMock.actions.map((a) => [a.label, a.href]),
    );
    const image = within(region).getByRole('img', { name: heroSplitMock.image.alt });
    expect(image.getAttribute('loading')).toBe('eager');
  });

  it('renders an h2 when asked and router links through linkComponent', () => {
    const RouterLink = ({
      href,
      children,
      ...rest
    }: {
      href: string;
      children?: React.ReactNode;
    }) => (
      <a href={href} data-router="" {...rest}>
        {children}
      </a>
    );
    render(<HeroSplit {...heroSplitMock} headingAs="h2" linkComponent={RouterLink} />);
    expect(screen.getByRole('heading', { level: 2, name: heroSplitMock.heading })).toBeTruthy();
    for (const link of screen.getAllByRole('link'))
      expect(link.hasAttribute('data-router')).toBe(true);
  });
});

describe('HeroFull', () => {
  it('shows the text over a background image, decorative by default', () => {
    const { container } = render(<HeroFull {...heroFullMock} />);
    expect(screen.getByRole('region', { name: heroFullMock.heading })).toBeTruthy();
    expect(screen.getByRole('heading', { level: 1 })).toBeTruthy();
    // alt="" removes the image from the accessibility tree.
    expect(screen.queryByRole('img')).toBeNull();
    expect(container.querySelector('img')?.getAttribute('alt')).toBe('');
    expect(screen.getAllByRole('link')).toHaveLength(2);
  });
});

describe('SectionHeading', () => {
  it('is a region with an h2, eyebrow and intro', () => {
    render(<SectionHeading {...sectionHeadingMock} />);
    const region = screen.getByRole('region', { name: sectionHeadingMock.heading });
    expect(within(region).getByRole('heading', { level: 2 })).toBeTruthy();
    expect(within(region).getByText(sectionHeadingMock.intro)).toBeTruthy();
  });
});

describe('RichText', () => {
  it('renders paragraphs, subheadings at headingAs, lists and quotes in order', () => {
    const { container } = render(<RichText {...richTextMock} headingAs="h3" />);
    expect(screen.getByRole('heading', { level: 3, name: 'What we promise' })).toBeTruthy();
    expect(screen.getAllByRole('listitem')).toHaveLength(3);
    expect(container.querySelector('blockquote cite')?.textContent).toBe('Greta Lind, founder');
    expect(container.querySelectorAll('p')).toHaveLength(3);
    // Without a heading of its own, the section is not a landmark.
    expect(screen.queryByRole('region')).toBeNull();
  });

  it('numbers ordered lists', () => {
    const { container } = render(
      <RichText content={[{ type: 'list', ordered: true, items: ['One', 'Two'] }]} />,
    );
    expect(container.querySelector('ol')?.children).toHaveLength(2);
  });
});

describe('MediaGrid', () => {
  it('renders each row as a list of figures with alt text and captions', () => {
    render(<MediaGrid {...mediaGridMock} />);
    const region = screen.getByRole('region', { name: mediaGridMock.heading });
    expect(within(region).getAllByRole('list')).toHaveLength(2);
    expect(within(region).getAllByRole('figure')).toHaveLength(4);
    expect(within(region).getByText('Planing the seat').tagName).toBe('FIGCAPTION');
    for (const image of within(region).getAllByRole('img'))
      expect(image.getAttribute('loading')).toBe('lazy');
  });

  it('is not a landmark without a heading', () => {
    render(<MediaGrid rows={mediaGridMock.rows} />);
    expect(screen.queryByRole('region')).toBeNull();
  });
});

describe('responsive pictures', () => {
  const img = (container: HTMLElement) => container.querySelector('picture > img');

  it('renders a <picture> whose <img> has the srcSet and the block’s sizes', () => {
    const { container } = render(<HeroSplit {...heroSplitMock} />);
    const image = img(container);
    expect(image?.getAttribute('srcset')).toMatch(/ 480w, .* 960w, .* 1920w$/);
    expect(image?.getAttribute('sizes')).toBe(genericSuite.imageSizes.heroSplit);
    expect(image?.getAttribute('width')).toBe('960');
    expect(image?.getAttribute('fetchpriority')).toBe('high');
  });

  it('art-directs with sources from a breakpoint up, widest first, then format-only sources', () => {
    const { container } = render(
      <HeroFull
        {...heroFullMock}
        image={{
          src: '/hero.jpg',
          alt: '',
          sources: [
            { srcSet: '/hero.avif 1x', type: 'image/avif' },
            { srcSet: '/hero-md.jpg 1x', minWidth: 'md' },
            { srcSet: '/hero-xl.jpg 1x', minWidth: 'xl' },
          ],
        }}
      />,
    );
    const sources = [...container.querySelectorAll('picture > source')];
    expect(sources.map((s) => [s.getAttribute('srcset'), s.getAttribute('media')])).toEqual([
      ['/hero-xl.jpg 1x', '(min-width: 80rem)'],
      ['/hero-md.jpg 1x', '(min-width: 48rem)'],
      ['/hero.avif 1x', null],
    ]);
    expect(sources[2]?.getAttribute('type')).toBe('image/avif');
    // Without a srcSet on the image, the <img> needs no sizes.
    expect(img(container)?.hasAttribute('sizes')).toBe(false);
  });

  it('lets picture.sizes override the block’s hint', () => {
    const { container } = render(
      <HeroSplit {...heroSplitMock} image={{ ...heroSplitMock.image, sizes: '50vw' }} />,
    );
    expect(img(container)?.getAttribute('sizes')).toBe('50vw');
  });

  it('sizes gallery images by the number of images per row', () => {
    const { container } = render(<MediaGrid {...mediaGridMock} />);
    const sizes = [...container.querySelectorAll('img')].map((i) => i.getAttribute('sizes'));
    expect(sizes[0]).toBe(genericSuite.imageSizes.grid(3, 2));
    expect(sizes[3]).toBe(genericSuite.imageSizes.grid(1, 1));
  });

  it('rejects sources at unknown breakpoints in the schema', () => {
    const result = heroSplitSchema.safeParse({
      ...heroSplitMock,
      image: { ...heroSplitMock.image, sources: [{ srcSet: 'a.jpg 1x', minWidth: 'tablet' }] },
    });
    expect(result.success).toBe(false);
  });
});
