/**
 * Cascade layers for all design-system CSS. App styles outside these layers always win, so apps
 * never need specificity hacks to override the system. Lowest to highest priority.
 */
export const LAYER_ROOT = 'ds';
export const LAYERS = ['reset', 'theme', 'components', 'utilities'] as const;
export type Layer = (typeof LAYERS)[number];

export function layerName(layer: Layer): `ds.${Layer}` {
  return `${LAYER_ROOT}.${layer}`;
}

/**
 * Declares the layer order. Every stylesheet starts with it, so the order is the same whichever
 * stylesheet the browser sees first.
 */
export const LAYER_ORDER_STATEMENT = `@layer ${LAYERS.map(layerName).join(', ')};`;
