import { useId } from 'react';
import { BlockHeader } from '../../shared/BlockHeader';
import { Section } from '../../shared/Section';
import { sectionHeadingDefaults } from './SectionHeading.props';
import type { SectionHeadingOwnProps } from './SectionHeading.schema';

export type SectionHeadingProps = SectionHeadingOwnProps;

/** Opens a section: eyebrow, heading and intro. */
export function SectionHeading({
  eyebrow,
  heading,
  headingAs = sectionHeadingDefaults.headingAs,
  intro,
  size = sectionHeadingDefaults.size,
  align = sectionHeadingDefaults.align,
  ...section
}: SectionHeadingProps) {
  const headingId = useId();
  return (
    <Section {...section} labelledBy={headingId}>
      <BlockHeader
        id={headingId}
        heading={heading}
        headingAs={headingAs}
        size={size === 'lg' ? 'heading1' : 'heading2'}
        eyebrow={eyebrow}
        intro={intro}
        align={align}
      />
    </Section>
  );
}
