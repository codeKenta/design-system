import { cx } from '../../shared/cx';
import type { AspectRatio, BlockImage as BlockImageData } from '../../shared/section.props';
import * as styles from './BlockImage.css';

export interface BlockImageProps {
  image: BlockImageData;
  ratio?: AspectRatio | undefined;
  /** Load straight away (heroes at the top of a page) instead of when scrolled near. */
  eager?: boolean | undefined;
  className?: string;
}

/** An image cropped to an aspect ratio. Decorative images (`alt: ''`) are hidden from screen readers. */
export function BlockImage({ image, ratio, eager = false, className }: BlockImageProps) {
  return (
    <img
      src={image.src}
      alt={image.alt}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      className={cx(styles.image, ratio && styles.ratio[ratio], className)}
    />
  );
}
