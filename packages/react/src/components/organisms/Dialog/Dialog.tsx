'use client';

import { X } from 'lucide-react';
import { Dialog as DialogPrimitive } from 'radix-ui';
import type { ComponentProps, ReactElement, ReactNode } from 'react';
import { usePortalContainer } from '../../../internal/PortalContainer';
import { cx } from '../../../internal/cx';
import { Heading } from '../../atoms/Heading';
import { IconButton } from '../../atoms/IconButton';
import * as s from './Dialog.css';
import { dialogDefaults } from './Dialog.props';
import type { DialogOwnProps } from './Dialog.schema';

export type DialogProps = DialogOwnProps &
  Pick<ComponentProps<typeof DialogPrimitive.Root>, 'open' | 'onOpenChange'> & {
    /** Element that opens the dialog, such as a Button. Leave it out when `open` is controlled. */
    trigger?: ReactElement;
    /** The body. */
    children?: ReactNode;
    /** Actions at the bottom, end-aligned. Wrap the one that cancels in DialogClose. */
    footer?: ReactNode;
    className?: string;
  };

/**
 * A modal window for a short task or decision. Focus moves into it and returns to the element
 * that opened it; Escape, the close button or a click outside closes it.
 */
export function Dialog({
  title,
  headingAs = dialogDefaults.headingAs,
  description,
  closeLabel,
  size = dialogDefaults.size,
  defaultOpen = false,
  open,
  onOpenChange,
  trigger,
  footer,
  className,
  children,
}: DialogProps) {
  const container = usePortalContainer();
  return (
    <DialogPrimitive.Root defaultOpen={defaultOpen} open={open} onOpenChange={onOpenChange}>
      {trigger && <DialogPrimitive.Trigger asChild>{trigger}</DialogPrimitive.Trigger>}
      <DialogPrimitive.Portal container={container}>
        <DialogPrimitive.Overlay className={s.overlay}>
          <DialogPrimitive.Content
            className={cx(s.content, s.size[size], className)}
            // Without a description, opt out explicitly so no dangling reference is set.
            {...(description === undefined && { 'aria-describedby': undefined })}
          >
            <div className={s.header}>
              <DialogPrimitive.Title asChild>
                <Heading as={headingAs} size="heading4">
                  {title}
                </Heading>
              </DialogPrimitive.Title>
              {description !== undefined && (
                <DialogPrimitive.Description className={s.description}>
                  {description}
                </DialogPrimitive.Description>
              )}
            </div>
            {children !== undefined && <div className={s.body}>{children}</div>}
            {footer !== undefined && <div className={s.footer}>{footer}</div>}
            {/* Last in the DOM, so focus starts in the content; drawn in the top corner. */}
            <DialogPrimitive.Close asChild>
              <IconButton
                icon={X}
                label={closeLabel}
                variant="ghost"
                tone="neutral"
                size="sm"
                className={s.close}
              />
            </DialogPrimitive.Close>
          </DialogPrimitive.Content>
        </DialogPrimitive.Overlay>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}

/** Makes its child (e.g. a Cancel Button) close the surrounding Dialog when activated. */
export function DialogClose({ children }: { children: ReactElement }) {
  return <DialogPrimitive.Close asChild>{children}</DialogPrimitive.Close>;
}
