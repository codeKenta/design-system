import { render } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { HeroSplit } from './generic';
import { heroSplitMock } from './mocks';
import {
  parsePlaceholder,
  placeholderImage,
  placeholderPicture,
  resolvePlaceholderSrc,
  resolvePlaceholderSrcSet,
  setPlaceholderResolver,
} from './placeholders';

const photo = ({ width, height, alt }: { width: number; height: number; alt: string }) =>
  `https://photos.test/${String(width)}x${String(height)}?q=${encodeURIComponent(alt)}`;

afterEach(() => {
  setPlaceholderResolver(undefined);
});

describe('placeholder resolver', () => {
  it('reads ratio, variant and size back from a placeholder', () => {
    expect(parsePlaceholder(placeholderImage('portrait', 2, 480))).toEqual({
      ratio: 'portrait',
      variant: 2,
      width: 480,
      height: 640,
    });
  });

  it('never treats other images as placeholders', () => {
    expect(parsePlaceholder('https://example.com/a.jpg')).toBeNull();
    expect(parsePlaceholder('data:image/svg+xml,%3Csvg%3E%3C%2Fsvg%3E')).toBeNull();
  });

  it('leaves everything alone without a resolver', () => {
    const { src, srcSet = '' } = placeholderPicture('square');
    expect(resolvePlaceholderSrc(src, 'A chair')).toBe(src);
    expect(resolvePlaceholderSrcSet(srcSet, 'A chair')).toBe(srcSet);
  });

  it('swaps placeholders, srcSet candidates included, and keeps real images', () => {
    setPlaceholderResolver(photo);
    const { src, srcSet = '' } = placeholderPicture('square');
    expect(resolvePlaceholderSrc(src, 'A chair')).toBe('https://photos.test/960x960?q=A%20chair');
    expect(resolvePlaceholderSrcSet(srcSet, 'A chair')).toBe(
      [480, 960, 1920]
        .map((w) => `https://photos.test/${String(w)}x${String(w)}?q=A%20chair ${String(w)}w`)
        .join(', '),
    );
    expect(resolvePlaceholderSrcSet('https://a.test/1.jpg 1x, https://a.test/2.jpg 2x', 'x')).toBe(
      'https://a.test/1.jpg 1x, https://a.test/2.jpg 2x',
    );
  });

  it('applies to block pictures when they render', () => {
    setPlaceholderResolver(photo);
    const { container } = render(<HeroSplit {...heroSplitMock} />);
    const img = container.querySelector('img');
    expect(img?.getAttribute('src')).toMatch(/^https:\/\/photos\.test\//);
    expect(img?.getAttribute('srcset')).not.toContain('data:image');
    expect(img?.getAttribute('alt')).toBe(heroSplitMock.image.alt);
  });
});
