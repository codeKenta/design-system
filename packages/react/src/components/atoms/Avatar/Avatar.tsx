'use client';

import { Avatar as AvatarPrimitive } from 'radix-ui';
import type { HTMLAttributes, Ref } from 'react';
import { cx } from '../../../internal/cx';
import { avatar, fallback as fallbackClass, image, size as sizeClass } from './Avatar.css';
import { avatarDefaults } from './Avatar.props';
import type { AvatarOwnProps } from './Avatar.schema';

export type AvatarProps = AvatarOwnProps &
  Omit<HTMLAttributes<HTMLSpanElement>, 'color' | 'children'> & { ref?: Ref<HTMLSpanElement> };

/**
 * A picture of a person or entity, with initials as fallback. The accessible name is `alt`
 * whether or not the image loads; an empty `alt` hides the avatar from assistive technology.
 */
export function Avatar({
  src,
  alt,
  fallback,
  size = avatarDefaults.size,
  className,
  ...rest
}: AvatarProps) {
  const a11y = alt ? { role: 'img', 'aria-label': alt } : { 'aria-hidden': true as const };
  return (
    <AvatarPrimitive.Root {...rest} {...a11y} className={cx(avatar, sizeClass[size], className)}>
      {src !== undefined && <AvatarPrimitive.Image src={src} alt="" className={image} />}
      <AvatarPrimitive.Fallback aria-hidden className={fallbackClass}>
        {fallback}
      </AvatarPrimitive.Fallback>
    </AvatarPrimitive.Root>
  );
}
