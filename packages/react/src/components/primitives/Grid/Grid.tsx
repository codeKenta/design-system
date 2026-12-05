import type { ElementType, ReactNode } from 'react';
import type { LayoutElementProps } from '../../../elements';
import { cx } from '../../../internal/cx';
import { mapResponsive } from '../../../internal/responsive';
import type { Responsive } from '../../../responsive';
import { sprinkles } from '../../../styles/sprinkles.css';
import { grid } from './Grid.css';
import { gridDefaults, type GridColumnCount } from './Grid.props';
import type { GridOwnProps } from './Grid.schema';

export type GridProps = Omit<GridOwnProps, 'columns'> & {
  /** Number of equal-width columns (1–12). Responsive, e.g. `{ base: 1, md: 3 }`. */
  columns?: Responsive<GridColumnCount>;
} & LayoutElementProps & { children?: ReactNode };

/** Places items in equal-width columns that can change per breakpoint. */
export function Grid({
  as = gridDefaults.as,
  columns = gridDefaults.columns,
  gap = gridDefaults.gap,
  className,
  children,
  ...rest
}: GridProps) {
  const Element = as as ElementType;
  const gridTemplateColumns = mapResponsive(columns, (n) => String(n) as `${GridColumnCount}`);
  return (
    <Element {...rest} className={cx(grid, sprinkles({ gap, gridTemplateColumns }), className)}>
      {children}
    </Element>
  );
}
