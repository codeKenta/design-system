import type { AnchorHTMLAttributes, ComponentType } from 'react';

/** Space above or below a block's content. The suite decides what each step measures. */
export const SECTION_SPACES = ['none', 'sm', 'md', 'lg'] as const;
export type SectionSpace = (typeof SECTION_SPACES)[number];

/** Block backgrounds. Each is a surface with its paired text colour. */
export const SECTION_BACKGROUNDS = ['default', 'subtle'] as const;
export type SectionBackground = (typeof SECTION_BACKGROUNDS)[number];

export const ALIGNMENTS = ['start', 'center'] as const;
export type Alignment = (typeof ALIGNMENTS)[number];

/** Image aspect ratios, by name, so a model or an editor picks a ratio rather than numbers. */
export const ASPECT_RATIOS = {
  square: '1 / 1',
  portrait: '3 / 4',
  landscape: '4 / 3',
  wide: '16 / 9',
} as const;
export type AspectRatio = keyof typeof ASPECT_RATIOS;
export const ASPECT_RATIO_NAMES = Object.keys(ASPECT_RATIOS) as AspectRatio[];

export const sectionDefaults = {
  spaceBefore: 'md',
  spaceAfter: 'md',
  background: 'default',
} as const;

export interface BlockImage {
  /** Image URL. */
  src: string;
  /** What the image shows; `''` when it is decorative. */
  alt: string;
}

export interface BlockAction {
  /** Link text: says where it goes. */
  label: string;
  href: string;
}

/** A router link component (e.g. Next.js `Link`) to render links with instead of `<a>`. */
export type LinkComponent = ComponentType<
  AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }
>;
