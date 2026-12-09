import { ASPECT_RATIOS, type AspectRatio, type BlockPicture } from './shared/section.props';

/** Neutral greys that read as "an image goes here" on light and dark pages alike. */
const TONES = [
  { back: '#b8bec6', shape: '#9ca4ae', sun: '#d5d9de' },
  { back: '#aeb6bf', shape: '#929ba6', sun: '#cfd4da' },
  { back: '#c2c7cd', shape: '#a5acb5', sun: '#dcdfe3' },
] as const;

/** Marks a placeholder SVG with its ratio and variant, so previews can swap it for a photo. */
const MARKER = 'data-ds-placeholder';
const DATA_URL_PREFIX = 'data:image/svg+xml,';

/** Widths placeholder `srcSet`s offer, like a real image pipeline would. */
const WIDTHS = [480, 960, 1920] as const;

function size(ratio: AspectRatio, width: number): [number, number] {
  const [w = 1, h = 1] = ASPECT_RATIOS[ratio].split(' / ').map(Number);
  return [width, Math.round((width * h) / w)];
}

/**
 * A placeholder image as an SVG data URL: a landscape pictogram in neutral greys, at an aspect
 * ratio. It ships with the package, so stories, visual tests and layout previews never load an
 * image from the network. `variant` (0–2) varies the shade, so a grid does not look repeated.
 */
export function placeholderImage(
  ratio: AspectRatio = 'landscape',
  variant = 0,
  width = 960,
): string {
  const [w, h] = size(ratio, width);
  const tone = TONES[Math.abs(variant) % TONES.length] ?? TONES[0];
  const m = Math.min(w, h);
  const svg = [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${String(w)}" height="${String(h)}" viewBox="0 0 ${String(w)} ${String(h)}" ${MARKER}="${ratio} ${String(Math.abs(variant) % TONES.length)}">`,
    `<rect width="100%" height="100%" fill="${tone.back}"/>`,
    `<circle cx="${String(w * 0.7)}" cy="${String(h * 0.32)}" r="${String(m * 0.1)}" fill="${tone.sun}"/>`,
    `<path d="M0 ${String(h)} L${String(w * 0.35)} ${String(h * 0.45)} L${String(w * 0.6)} ${String(h * 0.75)} L${String(w * 0.75)} ${String(h * 0.6)} L${String(w)} ${String(h * 0.9)} L${String(w)} ${String(h)} Z" fill="${tone.shape}"/>`,
    '</svg>',
  ].join('');
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

/** A `srcSet` of placeholder files at 480, 960 and 1920 pixels wide. */
export function placeholderSrcSet(ratio: AspectRatio = 'landscape', variant = 0): string {
  return WIDTHS.map((w) => `${placeholderImage(ratio, variant, w)} ${String(w)}w`).join(', ');
}

/**
 * A responsive placeholder picture (everything but `alt`, which the caller writes): a 960 px
 * fallback, a `srcSet` and the intrinsic size. Spread it into a block's image prop.
 */
export function placeholderPicture(
  ratio: AspectRatio = 'landscape',
  variant = 0,
): Omit<BlockPicture, 'alt'> {
  const [width, height] = size(ratio, 960);
  return {
    src: placeholderImage(ratio, variant, width),
    srcSet: placeholderSrcSet(ratio, variant),
    width,
    height,
  };
}

/** What a placeholder image is: its ratio, shade variant and pixel size. */
export interface PlaceholderInfo {
  ratio: AspectRatio;
  variant: number;
  width: number;
  height: number;
}

/** The placeholder a URL is, or `null` for any other image (real images are never touched). */
export function parsePlaceholder(url: string): PlaceholderInfo | null {
  if (!url.startsWith(DATA_URL_PREFIX)) return null;
  const svg = decodeURIComponent(url.slice(DATA_URL_PREFIX.length));
  const marker = new RegExp(`${MARKER}="([a-z]+) (\\d+)"`).exec(svg);
  const width = /\swidth="(\d+)"/.exec(svg);
  const height = /\sheight="(\d+)"/.exec(svg);
  if (!marker?.[1] || !marker[2] || !width?.[1] || !height?.[1]) return null;
  if (!(marker[1] in ASPECT_RATIOS)) return null;
  return {
    ratio: marker[1] as AspectRatio,
    variant: Number(marker[2]),
    width: Number(width[1]),
    height: Number(height[1]),
  };
}

/** Returns the URL to show instead of a placeholder: e.g. a stock photo of the same size. */
export type PlaceholderResolver = (placeholder: PlaceholderInfo & { alt: string }) => string;

let resolver: PlaceholderResolver | undefined;

/**
 * Shows something else in place of placeholder images, such as stock photos in a preview, or
 * goes back to the SVGs with `undefined`. Blocks read it when they render, so set it before
 * rendering, on the client: it is one setting per page, meant for previews and Storybook, not
 * for server rendering, where it would be shared between requests.
 */
export function setPlaceholderResolver(next: PlaceholderResolver | undefined): void {
  resolver = next;
}

/** `url` itself, or what the current resolver shows instead when it is a placeholder. */
export function resolvePlaceholderSrc(url: string, alt: string): string {
  if (!resolver) return url;
  const info = parsePlaceholder(url);
  return info ? resolver({ ...info, alt }) : url;
}

/** A `srcSet` with each placeholder candidate resolved; other candidates are kept as they are. */
export function resolvePlaceholderSrcSet(srcSet: string, alt: string): string {
  if (!resolver || !srcSet.includes(DATA_URL_PREFIX)) return srcSet;
  return srcSet
    .split(/,\s+/)
    .map((candidate) => {
      const [url = '', ...descriptor] = candidate.trim().split(/\s+/);
      return [resolvePlaceholderSrc(url, alt), ...descriptor].join(' ');
    })
    .join(', ');
}

export { ASPECT_RATIOS, ASPECT_RATIO_NAMES } from './shared/section.props';
export type { AspectRatio, BlockPicture, BlockPictureSource } from './shared/section.props';
