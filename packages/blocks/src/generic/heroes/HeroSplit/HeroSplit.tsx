import { useId } from 'react';
import { cx } from '../../../shared/cx';
import type {
  BlockAction,
  BlockPicture as BlockPictureData,
  LinkComponent,
} from '../../../shared/section.props';
import { BlockActions } from '../../shared/BlockActions';
import { BlockHeader } from '../../shared/BlockHeader';
import { BlockPicture } from '../../shared/BlockPicture';
import { Section } from '../../shared/Section';
import { genericSuite } from '../../suite';
import * as styles from './HeroSplit.css';
import { heroSplitDefaults } from './HeroSplit.props';
import type { HeroSplitOwnProps } from './HeroSplit.schema';

export type HeroSplitProps = Omit<HeroSplitOwnProps, 'actions' | 'image'> & {
  actions?: readonly BlockAction[] | undefined;
  image: BlockPictureData;
  /** Router link component for the actions; plain `<a>` by default. */
  linkComponent?: LinkComponent | undefined;
};

/** Hero: heading, text and calls to action beside a large image. */
export function HeroSplit({
  eyebrow,
  heading,
  headingAs = heroSplitDefaults.headingAs,
  text,
  actions,
  image,
  mediaPosition = heroSplitDefaults.mediaPosition,
  mediaShape = heroSplitDefaults.mediaShape,
  linkComponent,
  ...section
}: HeroSplitProps) {
  const headingId = useId();
  const atStart = mediaPosition === 'start';
  return (
    <Section {...section} labelledBy={headingId}>
      <div className={cx(styles.grid, atStart && styles.mediaStart)}>
        <div className={cx(styles.content, atStart && styles.contentEnd)}>
          <BlockHeader
            id={headingId}
            heading={heading}
            headingAs={headingAs}
            size="display"
            eyebrow={eyebrow}
          />
          {text ? <p className={styles.text}>{text}</p> : null}
          <BlockActions actions={actions} linkComponent={linkComponent} />
        </div>
        <BlockPicture
          picture={image}
          sizes={genericSuite.imageSizes.heroSplit}
          ratio={mediaShape === 'rounded' ? 'portrait' : 'square'}
          eager
          className={cx(
            styles.media,
            styles.shape[mediaShape],
            mediaShape === 'arch' && atStart && styles.archStart,
          )}
        />
      </div>
    </Section>
  );
}
