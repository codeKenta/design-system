import { Container } from '@ds/react';
import type { ReactNode } from 'react';
import { cx } from '../../shared/cx';
import {
  sectionDefaults,
  type SectionBackground,
  type SectionSpace,
} from '../../shared/section.props';
import * as styles from './Section.css';

export interface SectionProps {
  spaceBefore?: SectionSpace | undefined;
  spaceAfter?: SectionSpace | undefined;
  background?: SectionBackground | undefined;
  id?: string | undefined;
  /** Id of the block's heading: names the section, which makes it a region landmark. */
  labelledBy?: string | undefined;
  /** Content width; `full` for edge-to-edge media. */
  width?: 'md' | 'lg' | 'xl' | 'full';
  className?: string;
  children: ReactNode;
}

/** The outer frame of a Generic block: a `<section>` with suite spacing, a surface and a container. */
export function Section({
  spaceBefore = sectionDefaults.spaceBefore,
  spaceAfter = sectionDefaults.spaceAfter,
  background = sectionDefaults.background,
  id,
  labelledBy,
  width = 'lg',
  className,
  children,
}: SectionProps) {
  return (
    <section
      id={id}
      aria-labelledby={labelledBy}
      className={cx(
        styles.section,
        styles.background[background],
        styles.spaceBefore[spaceBefore],
        styles.spaceAfter[spaceAfter],
        className,
      )}
    >
      <Container size={width}>{children}</Container>
    </section>
  );
}
