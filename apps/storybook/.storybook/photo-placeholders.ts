import type { PlaceholderResolver } from '@ds/blocks/placeholders';

/**
 * Photos per brand, stored in public/photos/<brand>/ (credits in its README). Picked by hand from
 * Lorem Picsum to suit each brand's mood. To change a mood, replace the files and update the list.
 * Brands without photos (wireframe, or one made in the theme editor) keep the SVG placeholders.
 */
const BRAND_PHOTOS: Partial<Record<string, readonly number[]>> = {
  // Nordic calm: light Scandinavian interiors, fjords and still water.
  fjord: [625, 834, 1068, 305, 507, 412, 941, 1015],
  // Warm craft: woodworking tools, wood grain, coffee and handmade things.
  ember: [491, 490, 527, 307, 76, 42, 431, 998],
  // Modern SaaS: laptops, clean desks and devices.
  saasy: [0, 3, 48, 60, 180, 201, 445, 529],
};

/**
 * Placeholder → one of the brand's photos. Photos are handed out in the order pictures first ask,
 * keyed by alt text, so the images of a story are all different (up to the list's length), each
 * picture keeps its photo across `srcSet` widths and art-direction sources, and the same story
 * always gets the same photos. Each file is 1600 px wide and the block crops it to its ratio
 * (`object-fit: cover`). Call it per story for a fresh assignment. `undefined` for brands without
 * photos, which keeps the SVGs.
 */
export function photoResolver(brand: string): PlaceholderResolver | undefined {
  const photos = BRAND_PHOTOS[brand];
  if (!photos?.length) return undefined;
  const assigned = new Map<string, number>();
  return ({ alt }) => {
    let id = assigned.get(alt);
    if (id === undefined) {
      id = photos[assigned.size % photos.length] ?? 0;
      assigned.set(alt, id);
    }
    return `photos/${brand}/${String(id)}.webp`;
  };
}
