import { Heading } from '@ds/react';
import { cx } from '../../../shared/cx';
import { Section } from '../../shared/Section';
import * as styles from './RichText.css';
import { richTextDefaults } from './RichText.props';
import type { RichTextContent, RichTextOwnProps } from './RichText.schema';

export type RichTextProps = RichTextOwnProps;

function Item({
  item,
  headingAs,
}: {
  item: RichTextContent[number];
  headingAs: RichTextProps['headingAs'];
}) {
  switch (item.type) {
    case 'paragraph':
      return <p className={styles.paragraph}>{item.text}</p>;
    case 'heading':
      return (
        <Heading
          as={headingAs ?? richTextDefaults.headingAs}
          size="heading3"
          className={styles.subheading}
        >
          {item.text}
        </Heading>
      );
    case 'list': {
      const List = item.ordered ? 'ol' : 'ul';
      return (
        <List className={styles.list}>
          {item.items.map((text, index) => (
            <li key={`${String(index)}-${text}`}>{text}</li>
          ))}
        </List>
      );
    }
    case 'quote':
      return (
        <blockquote className={styles.quote}>
          <p className={styles.quoteText}>{item.text}</p>
          {item.cite ? <cite className={styles.cite}>{item.cite}</cite> : null}
        </blockquote>
      );
  }
}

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
      <div className={cx(styles.body, styles.width[width], align === 'center' && styles.centered)}>
        {content.map((item, index) => (
          <Item key={`${String(index)}-${item.type}`} item={item} headingAs={headingAs} />
        ))}
      </div>
    </Section>
  );
}
