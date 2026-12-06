import { LAYER_ROOT, LAYERS, type Layer } from '@ds/theme';
import { globalLayer } from '@vanilla-extract/css';

/**
 * The design-system cascade layers (see @ds/theme), declared in the same order as @ds/react does,
 * so block CSS, component CSS and theme CSS agree whichever loads first.
 */
const root = globalLayer(LAYER_ROOT);
const layers = Object.fromEntries(
  LAYERS.map((name) => [name, globalLayer({ parent: root }, name)]),
) as Record<Layer, string>;

export const { components } = layers;
