import { ASPECT_RATIOS, type AspectRatio, type BlockPicture } from './shared/section.props';

/** Neutral greys that read as "an image goes here" on light and dark pages alike. */
const TONES = [
  { back: '#b8bec6', shape: '#9ca4ae', sun: '#d5d9de' },
  { back: '#aeb6bf', shape: '#929ba6', sun: '#cfd4da' },
  { back: '#c2c7cd', shape: '#a5acb5', sun: '#dcdfe3' },
] as const;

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
    `<svg xmlns="http://www.w3.org/2000/svg" width="${String(w)}" height="${String(h)}" viewBox="0 0 ${String(w)} ${String(h)}">`,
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

export { ASPECT_RATIOS, ASPECT_RATIO_NAMES } from './shared/section.props';
export type { AspectRatio, BlockPicture, BlockPictureSource } from './shared/section.props';
