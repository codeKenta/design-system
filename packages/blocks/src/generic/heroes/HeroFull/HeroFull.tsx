import { Container } from '@ds/react';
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
import { genericSuite } from '../../suite';
import * as styles from './HeroFull.css';
import { heroFullDefaults } from './HeroFull.props';
import type { HeroFullOwnProps } from './HeroFull.schema';

export type HeroFullProps = Omit<HeroFullOwnProps, 'actions' | 'image'> & {
  actions?: readonly BlockAction[] | undefined;
  image: BlockPictureData;
  /** Router link component for the actions; plain `<a>` by default. */
  linkComponent?: LinkComponent | undefined;
};

/** Full-width hero: heading, text and calls to action over a background image. */
export function HeroFull({
  eyebrow,
  heading,
  headingAs = heroFullDefaults.headingAs,
  text,
  actions,
  image,
  overlay = heroFullDefaults.overlay,
  align = heroFullDefaults.align,
  height = heroFullDefaults.height,
  id,
  linkComponent,
}: HeroFullProps) {
  const headingId = useId();
  return (
    <section
      id={id}
      aria-labelledby={headingId}
      className={cx(styles.hero, styles.height[height], overlay === 'scrim' && styles.scrim)}
    >
      <BlockPicture
        picture={image}
        sizes={genericSuite.imageSizes.heroFull}
        eager
        className={styles.image}
      />
      <Container className={styles.inner}>
        <div
          className={cx(styles.content, styles.align[align], overlay === 'panel' && styles.panel)}
        >
          <BlockHeader
            id={headingId}
            heading={heading}
            headingAs={headingAs}
            size="display"
            eyebrow={eyebrow}
            align={align}
          />
          {text ? <p className={styles.text}>{text}</p> : null}
          <BlockActions
            actions={actions}
            align={align}
            secondary={overlay === 'scrim' ? 'solid' : 'outline'}
            linkComponent={linkComponent}
          />
        </div>
      </Container>
    </section>
  );
}
