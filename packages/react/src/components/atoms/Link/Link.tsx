import { ExternalLink } from 'lucide-react';
import { Slot } from 'radix-ui';
import type { AnchorHTMLAttributes, ReactNode, Ref } from 'react';
import { cx } from '../../../internal/cx';
import { focusRing } from '../../../styles/focus.css';
import { textTone } from '../../../styles/tone.css';
import { Icon } from '../Icon';
import { VisuallyHidden } from '../../primitives/VisuallyHidden';
import { link, newTabIcon } from './Link.css';
import { linkDefaults } from './Link.props';
import type { LinkOwnProps } from './Link.schema';

type NativeAnchor = Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href' | 'target' | 'color'>;

type Destination =
  | { asChild?: false; href: string }
  /** Wraps one child, e.g. a router link, which provides the destination. */
  | { asChild: true; href?: never; openInNewTab?: false; newTabHint?: never };

type NewTab =
  | { openInNewTab?: false; newTabHint?: never }
  | {
      openInNewTab: true;
      /** Screen-reader text, e.g. "opens in a new tab". */ newTabHint: string;
    };

export type LinkProps = Omit<LinkOwnProps, 'href' | 'asChild' | 'openInNewTab' | 'newTabHint'> &
  Destination &
  NewTab &
  NativeAnchor & { children: ReactNode; ref?: Ref<HTMLAnchorElement> };

/** A navigation link: underlined, with a visible focus ring. */
export function Link({
  tone = linkDefaults.tone,
  asChild = linkDefaults.asChild,
  openInNewTab = linkDefaults.openInNewTab,
  newTabHint,
  className,
  children,
  ...rest
}: LinkProps) {
  const classes = cx(link, textTone[tone], focusRing, className);
  if (asChild) {
    return (
      <Slot.Root {...rest} className={classes}>
        {children}
      </Slot.Root>
    );
  }
  return (
    <a
      {...rest}
      className={classes}
      {...(openInNewTab && { target: '_blank', rel: 'noopener noreferrer' })}
    >
      {children}
      {openInNewTab && (
        <>
          <Icon icon={ExternalLink} className={newTabIcon} />
          {/* Separates the hint in the accessible name. The hint is out of flow, so this space
              trails the line and is not drawn (no underlined gap). */}{' '}
          <VisuallyHidden>{newTabHint}</VisuallyHidden>
        </>
      )}
    </a>
  );
}
