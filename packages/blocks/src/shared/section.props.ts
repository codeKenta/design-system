import type { Breakpoint } from '@ds/tokens';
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

/** Image formats a `<source>` can offer; the browser takes the first it supports. */
export const PICTURE_TYPES = ['image/avif', 'image/webp', 'image/jpeg', 'image/png'] as const;
export type PictureType = (typeof PICTURE_TYPES)[number];

/** Breakpoints a `<source>` can start at, ordered narrow to wide. */
export const PICTURE_BREAKPOINTS = [
  'sm',
  'md',
  'lg',
  'xl',
] as const satisfies readonly Breakpoint[];

/** An alternative set of image files: another format, or another crop from a breakpoint up. */
export interface BlockPictureSource {
  /** Candidate files with their widths, e.g. `"a-640.avif 640w, a-1280.avif 1280w"`. */
  srcSet: string;
  /** Format of the files, so browsers that cannot show it skip this source. */
  type?: PictureType | undefined;
  /** Use this source from this breakpoint up (art direction), e.g. a wide crop from `md`. */
  minWidth?: Breakpoint | undefined;
  /** Display width hint for this source; defaults to the picture's `sizes`. */
  sizes?: string | undefined;
}

/** A responsive picture: a fallback `src`, optional width candidates and optional sources. */
export interface BlockPicture {
  /** Fallback image URL, for browsers without `srcset` support. */
  src: string;
  /** What the image shows; `''` when it is decorative. */
  alt: string;
  /** Candidate files with their widths, e.g. `"a-640.jpg 640w, a-1280.jpg 1280w"`. */
  srcSet?: string | undefined;
  /** Display width hint; each block sets one that fits its layout. Override only if needed. */
  sizes?: string | undefined;
  /** Intrinsic size of `src` in pixels: reserves space before the image loads. */
  width?: number | undefined;
  height?: number | undefined;
  /** Alternative formats or crops, tried before the fallback. */
  sources?: BlockPictureSource[] | undefined;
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
