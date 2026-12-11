'use client';

import { BRAND_ATTRIBUTE, MODE_ATTRIBUTE, themeStylesheet, type Theme } from '@ds/theme';
import { useMemo, useState, type ComponentPropsWithoutRef, type ReactNode } from 'react';
import { PortalContainerContext } from '../../../internal/PortalContainer';
import { themeRoot } from './ThemeRoot.css';
import { themeRootDefaults } from './ThemeRoot.props';
import type { ThemeRootOwnProps } from './ThemeRoot.schema';

export type ThemeRootProps = ThemeRootOwnProps & {
  /**
   * A theme object to apply at runtime, e.g. one generated from a brand input. It is validated
   * (allowed values, WCAG contrast) and throws if invalid. Its stylesheet is rendered inside the
   * root, also when server rendering, and follows every change to the theme (a live editor).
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
  brand = themeRootDefaults.brand,
  mode = themeRootDefaults.mode,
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
      {/*
       * A plain <style>, not a hoisted one (href + precedence): React keeps the first stylesheet
       * it sees for an href, so a theme edited under the same name would never update. The
       * stylesheet declares the layer order itself, so its place in the body does not matter.
       */}
      {stylesheet !== undefined && <style>{stylesheet}</style>}
      <PortalContainerContext value={container ?? undefined}>{children}</PortalContainerContext>
    </div>
  );
}
