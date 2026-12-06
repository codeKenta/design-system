'use client';

import { ChevronDown } from 'lucide-react';
import { Accordion as AccordionPrimitive } from 'radix-ui';
import {
  createContext,
  createElement,
  useContext,
  type HTMLAttributes,
  type ReactNode,
} from 'react';
import { cx } from '../../../internal/cx';
import * as s from './Accordion.css';
import { accordionDefaults, type ACCORDION_HEADING_LEVELS } from './Accordion.props';
import type { AccordionItemOwnProps, AccordionOwnProps } from './Accordion.schema';

type HeadingLevel = (typeof ACCORDION_HEADING_LEVELS)[number];

const HeadingLevelContext = createContext<HeadingLevel>('h3');

type ValueProps =
  | {
      type?: 'single';
      collapsible?: boolean;
      defaultValue?: string;
      /** Open item (controlled); `''` for none. */
      value?: string;
      onValueChange?: (value: string) => void;
    }
  | {
      type: 'multiple';
      collapsible?: undefined;
      defaultValue?: string[];
      /** Open items (controlled). */
      value?: string[];
      onValueChange?: (value: string[]) => void;
    };

export type AccordionProps = Omit<AccordionOwnProps, 'type' | 'collapsible' | 'defaultValue'> &
  ValueProps &
  Omit<HTMLAttributes<HTMLDivElement>, 'defaultValue' | 'dir'> & {
    /** AccordionItems. */
    children: ReactNode;
  };

/** Sections that expand and collapse under their titles. Compose with AccordionItem. */
export function Accordion({ headingAs, className, children, ...props }: AccordionProps) {
  const shared = { className: cx(s.root, className), children };
  return (
    <HeadingLevelContext value={headingAs}>
      {props.type === 'multiple' ? (
        <AccordionPrimitive.Root {...props} {...shared} type="multiple" />
      ) : (
        <AccordionPrimitive.Root
          {...props}
          {...shared}
          type="single"
          collapsible={props.collapsible ?? accordionDefaults.collapsible}
        />
      )}
    </HeadingLevelContext>
  );
}

export type AccordionItemProps = AccordionItemOwnProps & {
  /** The section's content, shown when open. */
  children: ReactNode;
  className?: string;
};

/** One section: a heading button (`title`) and the content it shows. */
export function AccordionItem({
  value,
  title,
  disabled = false,
  className,
  children,
}: AccordionItemProps) {
  const level = useContext(HeadingLevelContext);
  const trigger = (
    <AccordionPrimitive.Trigger className={s.trigger}>
      {title}
      <ChevronDown className={s.chevron} aria-hidden="true" focusable={false} />
    </AccordionPrimitive.Trigger>
  );
  return (
    <AccordionPrimitive.Item value={value} disabled={disabled} className={cx(s.item, className)}>
      <AccordionPrimitive.Header asChild>
        {createElement(level, { className: s.heading }, trigger)}
      </AccordionPrimitive.Header>
      <AccordionPrimitive.Content className={s.content}>
        <div className={s.panel}>{children}</div>
      </AccordionPrimitive.Content>
    </AccordionPrimitive.Item>
  );
}
