import { cx } from '../../../shared/cx';
import { RichTextBody } from '../../shared/RichTextBody';
import { Section } from '../../shared/Section';
import * as styles from './RichText.css';
import { richTextDefaults } from './RichText.props';
import type { RichTextOwnProps } from './RichText.schema';

export type RichTextProps = RichTextOwnProps;

/** Running text from plain data: paragraphs, subheadings, lists and quotes. */
export function RichText({
  content,
  headingAs = richTextDefaults.headingAs,
  width = richTextDefaults.width,
  align = richTextDefaults.align,
  ...section
}: RichTextProps) {
  return (
    <Section {...section}>
      <RichTextBody
        content={content}
        headingAs={headingAs}
        className={cx(styles.width[width], align === 'center' && styles.centered)}
      />
    </Section>
  );
}
