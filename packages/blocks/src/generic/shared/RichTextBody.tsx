import { Heading } from '@ds/react';
import { cx } from '../../shared/cx';
import type { RichTextContent } from './richTextContent.schema';
import * as styles from './RichTextBody.css';

export interface RichTextBodyProps {
  content: RichTextContent;
  /** Level of the subheadings in `content`. */
  headingAs: 'h2' | 'h3' | 'h4' | 'h5';
  className?: string | undefined;
}

function Item({
  item,
  headingAs,
}: {
  item: RichTextContent[number];
  headingAs: RichTextBodyProps['headingAs'];
}) {
  switch (item.type) {
    case 'paragraph':
      return <p className={styles.paragraph}>{item.text}</p>;
    case 'heading':
      return (
        <Heading as={headingAs} size="heading3" className={styles.subheading}>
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

/** Paragraphs, subheadings, lists and quotes from plain data, in reading order. */
export function RichTextBody({ content, headingAs, className }: RichTextBodyProps) {
  return (
    <div className={cx(styles.body, className)}>
      {content.map((item, index) => (
        <Item key={`${String(index)}-${item.type}`} item={item} headingAs={headingAs} />
      ))}
    </div>
  );
}
