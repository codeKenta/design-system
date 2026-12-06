import { Heading } from '@ds/react';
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
import { Section } from '../../shared/Section';
import { genericSuite } from '../../suite';
import * as styles from './FeatureCards.css';
import { featureCardsDefaults } from './FeatureCards.props';
import type { FeatureCard, FeatureCardsOwnProps } from './FeatureCards.schema';

export type FeatureCardsProps = Omit<FeatureCardsOwnProps, 'actions' | 'cards'> & {
  cards: readonly (Omit<FeatureCard, 'image'> & { image?: BlockPictureData | undefined })[];
  actions?: readonly BlockAction[] | undefined;
  /** Router link component for the card links and actions; plain `<a>` by default. */
  linkComponent?: LinkComponent | undefined;
};

type Columns = keyof typeof styles.columns;
const clampColumns = (n: number): Columns => Math.min(4, Math.max(2, Math.round(n))) as Columns;

/** A grid of cards with an image, title and short text; linked cards are one link each. */
export function FeatureCards({
  eyebrow,
  heading,
  headingAs = featureCardsDefaults.headingAs,
  intro,
  align = featureCardsDefaults.align,
  cards,
  columns = featureCardsDefaults.columns,
  ratio = featureCardsDefaults.ratio,
  actions,
  linkComponent,
  ...section
}: FeatureCardsProps) {
  const headingId = useId();
  const count = clampColumns(columns);
  const cardLevel = heading ? nextHeadingLevel(headingAs) : headingAs;
  const sizes = genericSuite.imageSizes.cards(count);
  const Anchor = linkComponent ?? 'a';
  return (
    <Section {...section} labelledBy={heading ? headingId : undefined}>
      {heading ? (
        <BlockHeader
          id={headingId}
          heading={heading}
          headingAs={headingAs}
          size="heading2"
          eyebrow={eyebrow}
          intro={intro}
          align={align}
          className={styles.header}
        />
      ) : null}
      <ul className={cx(styles.grid, styles.columns[count])}>
        {cards.map((card, index) => (
          <li
            key={`${String(index)}-${card.heading}`}
            className={cx(styles.card, card.href && styles.linkedCard)}
          >
            <Heading as={cardLevel} size="heading4">
              {card.href ? (
                <Anchor href={card.href} className={styles.link}>
                  {card.heading}
                </Anchor>
              ) : (
                card.heading
              )}
            </Heading>
            {card.text ? <p className={styles.text}>{card.text}</p> : null}
            {card.image ? (
              <div className={styles.media}>
                <BlockPicture
                  picture={card.image}
                  sizes={sizes}
                  ratio={ratio}
                  className={cx(styles.image, card.href && styles.zoom)}
                />
              </div>
            ) : null}
          </li>
        ))}
      </ul>
      <BlockActions
        actions={actions}
        align={align}
        linkComponent={linkComponent}
        className={styles.actions}
      />
    </Section>
  );
}
