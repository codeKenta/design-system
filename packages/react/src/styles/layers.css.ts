import { LAYER_ROOT, LAYERS, type Layer } from '@ds/theme';
import { globalLayer } from '@vanilla-extract/css';

/**
 * The design-system cascade layers (see @ds/theme). Declared here in the same order, so component
 * CSS and theme CSS agree whichever loads first.
 */
const root = globalLayer(LAYER_ROOT);
const layers = Object.fromEntries(
  LAYERS.map((name) => [name, globalLayer({ parent: root }, name)]),
) as Record<Layer, string>;

export const { reset, theme, components, utilities } = layers;
