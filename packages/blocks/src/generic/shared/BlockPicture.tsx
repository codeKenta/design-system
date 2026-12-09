import { BREAKPOINTS } from '@ds/tokens';
import { resolvePlaceholderSrc, resolvePlaceholderSrcSet } from '../../placeholders';
import { cx } from '../../shared/cx';
import {
  PICTURE_BREAKPOINTS,
  type AspectRatio,
  type BlockPicture as BlockPictureData,
  type BlockPictureSource,
} from '../../shared/section.props';
import * as styles from './BlockPicture.css';

export interface BlockPictureProps {
  picture: BlockPictureData;
  /** The block's display width hint for its layout; `picture.sizes` overrides it. */
  sizes: string;
  ratio?: AspectRatio | undefined;
  /** Load straight away with high priority (heroes at the top of a page) instead of lazily. */
  eager?: boolean | undefined;
  /** Class for the `<img>`, which is the element layouts place. */
  className?: string;
}

const rank = (source: BlockPictureSource) =>
  source.minWidth ? PICTURE_BREAKPOINTS.indexOf(source.minWidth) : -1;

/**
 * A responsive `<picture>`: art-directed and format sources first (widest breakpoint first, as
 * the browser takes the first match), then an `<img>` with width candidates and the block's
 * `sizes`. Decorative pictures (`alt: ''`) are hidden from screen readers.
 */
export function BlockPicture({
  picture,
  sizes,
  ratio,
  eager = false,
  className,
}: BlockPictureProps) {
  const displaySizes = picture.sizes ?? sizes;
  // Placeholder images can be swapped for something else in previews (setPlaceholderResolver).
  const srcSet = (value: string) => resolvePlaceholderSrcSet(value, picture.alt);
  const sources = [...(picture.sources ?? [])].sort((a, b) => rank(b) - rank(a));
  return (
    <picture className={styles.picture}>
      {sources.map((source) => (
        <source
          key={`${source.minWidth ?? ''}-${source.type ?? ''}-${source.srcSet}`}
          srcSet={srcSet(source.srcSet)}
          type={source.type}
          media={source.minWidth ? `(min-width: ${BREAKPOINTS[source.minWidth]})` : undefined}
          sizes={source.sizes ?? displaySizes}
        />
      ))}
      <img
        src={resolvePlaceholderSrc(picture.src, picture.alt)}
        srcSet={picture.srcSet && srcSet(picture.srcSet)}
        sizes={picture.srcSet ? displaySizes : undefined}
        width={picture.width}
        height={picture.height}
        alt={picture.alt}
        loading={eager ? 'eager' : 'lazy'}
        fetchPriority={eager ? 'high' : undefined}
        decoding="async"
        className={cx(styles.image, ratio && styles.ratio[ratio], className)}
      />
    </picture>
  );
}
