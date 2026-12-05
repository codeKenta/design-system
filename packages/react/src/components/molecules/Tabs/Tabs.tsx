'use client';

import { Tabs as TabsPrimitive } from 'radix-ui';
import type { ComponentProps, ReactNode } from 'react';
import { cx } from '../../../internal/cx';
import * as s from './Tabs.css';
import { tabsDefaults } from './Tabs.props';
import type { TabListOwnProps, TabOwnProps, TabPanelOwnProps, TabsOwnProps } from './Tabs.schema';

export type TabsProps = TabsOwnProps &
  Omit<ComponentProps<typeof TabsPrimitive.Root>, keyof TabsOwnProps | 'dir'> & {
    /** Called with the value of the newly shown tab. */
    onValueChange?: (value: string) => void;
    /** A TabList followed by one TabPanel per Tab. */
    children: ReactNode;
  };

/** Panels of related content, one shown at a time. Compose with TabList, Tab and TabPanel. */
export function Tabs({
  orientation = tabsDefaults.orientation,
  activationMode = tabsDefaults.activationMode,
  className,
  ...rest
}: TabsProps) {
  return (
    <TabsPrimitive.Root
      {...rest}
      orientation={orientation}
      activationMode={activationMode}
      className={cx(s.root, className)}
    />
  );
}

export type TabListProps = TabListOwnProps &
  Omit<ComponentProps<typeof TabsPrimitive.List>, 'aria-label' | 'asChild'> & {
    children: ReactNode;
  };

/** The row (or column) of tabs. Named by `label`. */
export function TabList({ label, className, ...rest }: TabListProps) {
  return <TabsPrimitive.List {...rest} aria-label={label} className={cx(s.list, className)} />;
}

export type TabProps = TabOwnProps &
  Omit<ComponentProps<typeof TabsPrimitive.Trigger>, 'value' | 'asChild'> & {
    /** The tab's visible label. */
    children: ReactNode;
  };

/** One tab. Its `value` links it to a TabPanel. */
export function Tab({ disabled = false, className, ...rest }: TabProps) {
  return <TabsPrimitive.Trigger {...rest} disabled={disabled} className={cx(s.tab, className)} />;
}

export type TabPanelProps = TabPanelOwnProps &
  Omit<ComponentProps<typeof TabsPrimitive.Content>, 'value' | 'asChild'> & {
    children: ReactNode;
  };

/**
 * Content shown when the Tab with the same value is selected. It is focusable, so keyboard users
 * can reach it even when it holds no interactive elements.
 */
export function TabPanel({ className, ...rest }: TabPanelProps) {
  return <TabsPrimitive.Content {...rest} className={cx(s.panel, className)} />;
}
