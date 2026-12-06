import { Heading } from '@ds/react';
import { useId } from 'react';
import { cx } from '../../../shared/cx';
import { BlockPicture } from '../../shared/BlockPicture';
import { Section } from '../../shared/Section';
import { genericSuite } from '../../suite';
import * as styles from './MediaGrid.css';
import { mediaGridDefaults } from './MediaGrid.props';
import type { MediaGridOwnProps } from './MediaGrid.schema';

export type MediaGridProps = MediaGridOwnProps;

/** A gallery of images in rows; each row has its own aspect ratio. */
export function MediaGrid({
  heading,
  headingAs = mediaGridDefaults.headingAs,
  rows,
  width = mediaGridDefaults.width,
  ...section
}: MediaGridProps) {
  const headingId = useId();
  return (
    <Section {...section} width={width} labelledBy={heading ? headingId : undefined}>
      {heading ? (
        <Heading id={headingId} as={headingAs} size="heading2" className={styles.heading}>
          {heading}
        </Heading>
      ) : null}
      <div className={styles.grid}>
        {rows.map((row, rowIndex) => {
          const ratio = row.ratio ?? mediaGridDefaults.ratio;
          const pairs = (ratio === 'portrait' || ratio === 'square') && row.images.length > 1;
          const sizes = genericSuite.imageSizes.grid(row.images.length, pairs ? 2 : 1);
          return (
            <ul
              key={`${String(rowIndex)}-${ratio}`}
              className={cx(styles.row, styles.narrowColumns[pairs ? 'two' : 'one'])}
            >
              {row.images.map((image, index) => (
                <li key={`${String(index)}-${image.src}`}>
                  <figure className={styles.figure}>
                    <BlockPicture
                      picture={image}
                      sizes={sizes}
                      ratio={ratio}
                      className={styles.media}
                    />
                    {image.caption ? (
                      <figcaption className={styles.caption}>{image.caption}</figcaption>
                    ) : null}
                  </figure>
                </li>
              ))}
            </ul>
          );
        })}
      </div>
    </Section>
  );
}
