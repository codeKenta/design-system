'use client';

import { Tooltip as TooltipPrimitive } from 'radix-ui';
import type { ComponentProps, ReactElement } from 'react';
import { usePortalContainer } from '../../../internal/PortalContainer';
import { cx } from '../../../internal/cx';
import * as s from './Tooltip.css';
import { tooltipDefaults } from './Tooltip.props';
import type { TooltipOwnProps } from './Tooltip.schema';

const OFFSET = 4;

export type TooltipProps = TooltipOwnProps &
  Pick<ComponentProps<typeof TooltipPrimitive.Root>, 'open' | 'onOpenChange'> & {
    /** The trigger: one focusable element, such as a Button, IconButton or Link. */
    children: ReactElement;
    className?: string;
  };

/**
 * A short description that appears on hover or keyboard focus of its trigger. It stays open while
 * hovered, closes with Escape and is linked to the trigger with `aria-describedby`.
 */
export function Tooltip({
  content,
  side = tooltipDefaults.side,
  align = tooltipDefaults.align,
  delay = tooltipDefaults.delay,
  defaultOpen = false,
  open,
  onOpenChange,
  className,
  children,
}: TooltipProps) {
  const container = usePortalContainer();
  return (
    <TooltipPrimitive.Provider delayDuration={delay}>
      <TooltipPrimitive.Root defaultOpen={defaultOpen} open={open} onOpenChange={onOpenChange}>
        <TooltipPrimitive.Trigger asChild>{children}</TooltipPrimitive.Trigger>
        <TooltipPrimitive.Portal container={container}>
          <TooltipPrimitive.Content
            side={side}
            align={align}
            sideOffset={OFFSET}
            collisionPadding={OFFSET * 2}
            className={cx(s.content, className)}
          >
            {content}
            <TooltipPrimitive.Arrow className={s.arrow} width={10} height={5} />
          </TooltipPrimitive.Content>
        </TooltipPrimitive.Portal>
      </TooltipPrimitive.Root>
    </TooltipPrimitive.Provider>
  );
}
