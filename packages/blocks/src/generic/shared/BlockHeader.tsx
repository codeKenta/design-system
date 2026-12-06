import { Heading } from '@ds/react';
import { cx } from '../../shared/cx';
import type { Alignment } from '../../shared/section.props';
import * as styles from './BlockHeader.css';

export interface BlockHeaderProps {
  id: string;
  heading: string;
  headingAs: 'h1' | 'h2' | 'h3' | 'h4';
  size: 'display' | 'heading1' | 'heading2' | 'heading3';
  eyebrow?: string | undefined;
  intro?: string | undefined;
  align?: Alignment | undefined;
  className?: string;
}

/** Eyebrow, heading and intro: the same heading style in every Generic block. */
export function BlockHeader({
  id,
  heading,
  headingAs,
  size,
  eyebrow,
  intro,
  align = 'start',
  className,
}: BlockHeaderProps) {
  return (
    <header className={cx(styles.header, styles.align[align], className)}>
      <Heading id={id} as={headingAs} size={size} align={align}>
        {heading}
      </Heading>
      {eyebrow ? <p className={styles.eyebrow}>{eyebrow}</p> : null}
      {intro ? <p className={styles.intro}>{intro}</p> : null}
    </header>
  );
}
