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
import { nextHeadingLevel } from '../../shared/headingLevels';
import { RichTextBody } from '../../shared/RichTextBody';
import { Section } from '../../shared/Section';
import { genericSuite } from '../../suite';
import * as styles from './FeatureSplit.css';
import { featureSplitDefaults } from './FeatureSplit.props';
import type { FeatureSplitOwnProps } from './FeatureSplit.schema';

export type FeatureSplitProps = Omit<FeatureSplitOwnProps, 'actions' | 'image'> & {
  actions?: readonly BlockAction[] | undefined;
  image: BlockPictureData;
  /** Router link component for the actions; plain `<a>` by default. */
  linkComponent?: LinkComponent | undefined;
};

/** A feature or topic: heading, text and calls to action beside an image. */
export function FeatureSplit({
  eyebrow,
  heading,
  headingAs = featureSplitDefaults.headingAs,
  body,
  actions,
  image,
  mediaPosition = featureSplitDefaults.mediaPosition,
  ratio = featureSplitDefaults.ratio,
  linkComponent,
  ...section
}: FeatureSplitProps) {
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
            size="heading2"
            eyebrow={eyebrow}
          />
          {body ? <RichTextBody content={body} headingAs={nextHeadingLevel(headingAs)} /> : null}
          <BlockActions actions={actions} linkComponent={linkComponent} />
        </div>
        <BlockPicture
          picture={image}
          sizes={genericSuite.imageSizes.featureSplit}
          ratio={ratio}
          className={styles.media}
        />
      </div>
    </Section>
  );
}
