'use client';

import { createContext, useContext } from 'react';

/**
 * Element that portalled content (dialogs, menus, toasts, tooltips) should render into, so it
 * inherits the theme of the nearest ThemeRoot. `undefined` means document.body.
 */
export const PortalContainerContext = createContext<HTMLElement | undefined>(undefined);

export function usePortalContainer(): HTMLElement | undefined {
  return useContext(PortalContainerContext);
}
