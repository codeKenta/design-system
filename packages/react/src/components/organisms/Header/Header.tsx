'use client';

import { Menu, X } from 'lucide-react';
import {
  useId,
  useRef,
  useState,
  type AnchorHTMLAttributes,
  type ComponentType,
  type HTMLAttributes,
  type KeyboardEvent,
  type ReactNode,
  type Ref,
} from 'react';
import { cx } from '../../../internal/cx';
import { IconButton } from '../../atoms/IconButton';
import * as s from './Header.css';
import { headerDefaults } from './Header.props';
import type { HeaderOwnProps } from './Header.schema';

export type HeaderProps = HeaderOwnProps &
  Omit<HTMLAttributes<HTMLElement>, 'title' | 'children'> & {
    /** Logo shown before the title. Decorative: the title is its text alternative. */
    logo?: ReactNode;
    /** Controls at the end, such as a Button or IconButton. They stay visible when narrow. */
    actions?: ReactNode;
    /**
     * Link component for the title and items, e.g. a router's `Link`. It receives `href`,
     * `className`, `aria-current`, `onClick` and `children`. Defaults to a plain `<a>`.
     */
    linkComponent?: ComponentType<AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }>;
    ref?: Ref<HTMLElement>;
  };

/**
 * The top bar of a site or app: name or logo, main navigation and actions. When narrow, the links
 * move behind a menu button.
 */
export function Header({
  title,
  homeHref,
  navLabel,
  items,
  menuLabel,
  sticky = headerDefaults.sticky,
  logo,
  actions,
  linkComponent,
  className,
  ...rest
}: HeaderProps) {
  const Anchor = linkComponent ?? 'a';
  const listId = useId();
  const [open, setOpen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'Escape' && open) {
      setOpen(false);
      toggleRef.current?.focus();
    }
  };

  const brand = (
    <>
      {logo !== undefined && <span aria-hidden="true">{logo}</span>}
      {title}
    </>
  );

  return (
    <header {...rest} className={cx(s.header, sticky && s.sticky, className)}>
      <div className={s.bar}>
        {homeHref !== undefined ? (
          <Anchor href={homeHref} className={s.brand}>
            {brand}
          </Anchor>
        ) : (
          <span className={s.brand}>{brand}</span>
        )}
        <nav aria-label={navLabel} className={s.nav} onKeyDown={onKeyDown}>
          <IconButton
            ref={toggleRef}
            icon={open ? X : Menu}
            label={menuLabel}
            aria-expanded={open}
            aria-controls={listId}
            className={s.toggle}
            onClick={() => {
              setOpen((value) => !value);
            }}
          />
          <ul id={listId} className={s.list} data-open={open ? '' : undefined}>
            {items.map((item) => (
              <li key={item.href}>
                <Anchor
                  href={item.href}
                  className={s.link}
                  aria-current={item.current ? 'page' : undefined}
                  onClick={() => {
                    setOpen(false);
                  }}
                >
                  {item.label}
                </Anchor>
              </li>
            ))}
          </ul>
        </nav>
        {actions !== undefined && <div className={s.actions}>{actions}</div>}
      </div>
    </header>
  );
}
