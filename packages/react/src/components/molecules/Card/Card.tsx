import type { HTMLAttributes, ReactNode, Ref } from 'react';
import { cx } from '../../../internal/cx';
import { Heading } from '../../atoms/Heading';
import * as s from './Card.css';
import { cardDefaults, type CARD_HEADING_LEVELS } from './Card.props';
import type { CardOwnProps } from './Card.schema';

type HeadingLevel = (typeof CARD_HEADING_LEVELS)[number];

type TitleProps =
  { title: string; headingAs: HeadingLevel } | { title?: undefined; headingAs?: HeadingLevel };

export type CardProps = Omit<CardOwnProps, 'title' | 'headingAs'> &
  TitleProps &
  Omit<HTMLAttributes<HTMLElement>, 'title' | 'color'> & {
    /** Body content. */
    children?: ReactNode;
    /** Actions at the bottom, e.g. Buttons or Links. */
    footer?: ReactNode;
    ref?: Ref<HTMLElement>;
  };

/** A surface that groups related content, with optional title, description, body and footer. */
export function Card({
  title,
  headingAs,
  description,
  variant = cardDefaults.variant,
  as: Element = cardDefaults.as,
  footer,
  className,
  children,
  ref,
  ...rest
}: CardProps) {
  return (
    <Element
      {...rest}
      ref={ref as Ref<HTMLDivElement & HTMLLIElement>}
      className={cx(s.card, s.variant[variant], className)}
    >
      {(title ?? description) && (
        <div className={s.header}>
          {title && (
            <Heading as={headingAs} size="heading5">
              {title}
            </Heading>
          )}
          {description && <p className={s.description}>{description}</p>}
        </div>
      )}
      {children !== undefined && <div className={s.body}>{children}</div>}
      {footer !== undefined && <div className={s.footer}>{footer}</div>}
    </Element>
  );
}
