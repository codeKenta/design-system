import type { LucideIcon, LucideProps } from 'lucide-react';
import { cx } from '../../../internal/cx';
import { textTone } from '../../../styles/tone.css';
import { icon as iconClass, size as sizeClass } from './Icon.css';
import { iconDefaults } from './Icon.props';
import type { IconOwnProps } from './Icon.schema';

export type IconProps = IconOwnProps & {
  /** The icon to render, imported from lucide-react, e.g. `import { Search } from 'lucide-react'`. */
  icon: LucideIcon;
} & Omit<LucideProps, 'size' | 'color' | 'ref'>;

/** An icon from lucide-react, sized and coloured with tokens. Decorative unless given a label. */
export function Icon({
  icon: Glyph,
  size = iconDefaults.size,
  tone = iconDefaults.tone,
  label,
  className,
  ...rest
}: IconProps) {
  const a11y = label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true as const };
  return (
    <Glyph
      {...rest}
      {...a11y}
      focusable={false}
      className={cx(iconClass, sizeClass[size], textTone[tone], className)}
    />
  );
}
