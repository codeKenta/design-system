'use client';

import {
  BRAND_ATTRIBUTE,
  MODE_ATTRIBUTE,
  themeStylesheet,
  type Brand,
  type Mode,
  type Theme,
} from '@ds/theme';
import { useMemo, useState, type ComponentPropsWithoutRef, type ReactNode } from 'react';
import { PortalContainerContext } from '../../internal/PortalContainer';
import { themeRoot } from './ThemeRoot.css';

export type ThemeRootProps = {
  /** Brand theme for this region. Ignored when `theme` is given. */
  brand?: Brand;
  /** Colour mode for this region. */
  mode?: Mode;
  /**
   * A theme object to apply at runtime, e.g. one generated from a brand input. It is validated
   * (allowed values, WCAG contrast) and throws if invalid. Its stylesheet is added to the document
   * head once, also when server rendering.
   */
  theme?: Theme;
  /** Content rendered in the theme. */
  children: ReactNode;
} & Omit<ComponentPropsWithoutRef<'div'>, 'children'>;

/**
 * Applies a brand and mode to everything inside it, including portalled content such as dialogs
 * and menus. For a whole page, prefer setting `data-ds-brand` and `data-ds-mode` on `<html>` and
 * loading `@ds/theme/themes.css`; use ThemeRoot for themed regions and runtime themes.
 */
export function ThemeRoot({
  brand = 'fjord',
  mode = 'light',
  theme,
  className,
  children,
  ...rest
}: ThemeRootProps) {
  const [container, setContainer] = useState<HTMLDivElement | null>(null);
  const stylesheet = useMemo(() => (theme ? themeStylesheet(theme) : undefined), [theme]);
  const brandName = theme ? theme.name : brand;

  return (
    <div
      {...rest}
      ref={setContainer}
      {...{ [BRAND_ATTRIBUTE]: brandName, [MODE_ATTRIBUTE]: mode }}
      className={className ? `${themeRoot} ${className}` : themeRoot}
    >
      {stylesheet !== undefined && (
        <style href={`ds-theme-${brandName}`} precedence="ds-theme">
          {stylesheet}
        </style>
      )}
      <PortalContainerContext value={container ?? undefined}>{children}</PortalContainerContext>
    </div>
  );
}
