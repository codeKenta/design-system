import type { BrandInput } from '../brand.ts';
import { resolveTheme } from '../resolve.ts';
import type { Theme } from '../schema.ts';
import { ember } from './ember.ts';
import { fjord } from './fjord.ts';
import { saasy } from './saasy.ts';
import { wireframe } from './wireframe.ts';

/** Brands shipped with the design system. `wireframe` is for trying out layouts, not a real brand. */
export const BRANDS = ['fjord', 'ember', 'saasy', 'wireframe'] as const;
export type Brand = (typeof BRANDS)[number];

export const brandInputs: Record<Brand, BrandInput> = { fjord, ember, saasy, wireframe };

const cache = new Map<Brand, Theme>();

/** The resolved theme for a shipped brand. */
export function getTheme(brand: Brand): Theme {
  let theme = cache.get(brand);
  if (!theme) {
    theme = resolveTheme(brandInputs[brand]).theme;
    cache.set(brand, theme);
  }
  return theme;
}

export { ember, fjord, saasy, wireframe };
