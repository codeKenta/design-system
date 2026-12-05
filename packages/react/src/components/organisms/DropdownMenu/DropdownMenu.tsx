'use client';

import { DropdownMenu as MenuPrimitive } from 'radix-ui';
import type { AnchorHTMLAttributes, ComponentProps, ComponentType, ReactElement, Ref } from 'react';
import { usePortalContainer } from '../../../internal/PortalContainer';
import { cx } from '../../../internal/cx';
import * as s from './DropdownMenu.css';
import { dropdownMenuDefaults } from './DropdownMenu.props';
import type { DropdownMenuOwnProps } from './DropdownMenu.schema';

const OFFSET = 4;

export type DropdownMenuProps = DropdownMenuOwnProps &
  Pick<ComponentProps<typeof MenuPrimitive.Root>, 'open' | 'onOpenChange'> & {
    /** The trigger: one button, such as a Button or IconButton, that names the menu. */
    children: ReactElement;
    /** Called with the `value` of the chosen item. */
    onSelect?: (value: string) => void;
    /**
     * Link component for items with `href`, e.g. a router's `Link`. It receives `href`, `ref` and
     * the menu item's attributes (role, tabIndex, handlers), and must pass them all to its `<a>`.
     * Defaults to a plain `<a>`.
     */
    linkComponent?: ComponentType<
      AnchorHTMLAttributes<HTMLAnchorElement> & { href: string; ref?: Ref<HTMLAnchorElement> }
    >;
    className?: string;
  };

/** A list of actions that opens from a button, with the WAI-ARIA menu keyboard model. */
export function DropdownMenu({
  items,
  side = dropdownMenuDefaults.side,
  align = dropdownMenuDefaults.align,
  defaultOpen = false,
  open,
  onOpenChange,
  onSelect,
  linkComponent: RouterLink,
  className,
  children,
}: DropdownMenuProps) {
  const container = usePortalContainer();
  return (
    // Not modal (as in the WAI-ARIA menu button pattern): the page is not hidden from assistive
    // technology or scroll-locked. Escape, Tab and a click outside still close the menu.
    <MenuPrimitive.Root
      modal={false}
      defaultOpen={defaultOpen}
      open={open}
      onOpenChange={onOpenChange}
    >
      <MenuPrimitive.Trigger asChild>{children}</MenuPrimitive.Trigger>
      <MenuPrimitive.Portal container={container}>
        <MenuPrimitive.Content
          side={side}
          align={align}
          sideOffset={OFFSET}
          collisionPadding={OFFSET * 2}
          className={cx(s.content, className)}
        >
          {items.map((item, index) => {
            if (item.type === 'separator')
              return (
                <MenuPrimitive.Separator
                  key={`separator-${String(index)}`}
                  className={s.separator}
                />
              );
            const { value, label, href, tone, disabled = false } = item;
            const Anchor = RouterLink ?? 'a';
            return (
              <MenuPrimitive.Item
                key={value}
                disabled={disabled}
                asChild={href !== undefined}
                onSelect={() => onSelect?.(value)}
                className={cx(s.item, tone === 'danger' && s.danger)}
              >
                {href !== undefined ? <Anchor href={href}>{label}</Anchor> : label}
              </MenuPrimitive.Item>
            );
          })}
        </MenuPrimitive.Content>
      </MenuPrimitive.Portal>
    </MenuPrimitive.Root>
  );
}
