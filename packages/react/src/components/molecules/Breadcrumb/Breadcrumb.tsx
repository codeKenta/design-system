import { ChevronRight } from 'lucide-react';
import type { ComponentType, HTMLAttributes, ReactNode, Ref } from 'react';
import { cx } from '../../../internal/cx';
import { Link } from '../../atoms/Link';
import * as s from './Breadcrumb.css';
import type { BreadcrumbOwnProps } from './Breadcrumb.schema';

export type BreadcrumbProps = BreadcrumbOwnProps &
  Omit<HTMLAttributes<HTMLElement>, 'children'> & {
    /**
     * Link component to render items with, e.g. a router's `Link`. It receives `href` and
     * `children`. Defaults to a plain `<a>`.
     */
    linkComponent?: ComponentType<{ href: string; children: ReactNode }>;
    ref?: Ref<HTMLElement>;
  };

/**
 * Where the current page sits in the site hierarchy: a `nav` landmark with an ordered list of
 * links, ending in the current page.
 */
export function Breadcrumb({
  label,
  items,
  linkComponent: RouterLink,
  className,
  ...rest
}: BreadcrumbProps) {
  return (
    <nav {...rest} aria-label={label} className={className}>
      <ol className={s.list}>
        {items.map((item, index) => {
          const isCurrent = index === items.length - 1;
          let content: ReactNode;
          if (isCurrent || item.href === undefined) {
            content = (
              <span
                className={cx(isCurrent && s.current)}
                aria-current={isCurrent ? 'page' : undefined}
              >
                {item.label}
              </span>
            );
          } else if (RouterLink) {
            content = (
              <Link asChild tone="inherit">
                <RouterLink href={item.href}>{item.label}</RouterLink>
              </Link>
            );
          } else {
            content = (
              <Link href={item.href} tone="inherit">
                {item.label}
              </Link>
            );
          }
          return (
            <li key={`${String(index)}-${item.label}`} className={s.item}>
              {content}
              {!isCurrent && (
                <ChevronRight className={s.separator} aria-hidden="true" focusable={false} />
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
