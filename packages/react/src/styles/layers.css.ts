import { globalLayer } from '@vanilla-extract/css';

/**
 * Cascade layers for all library CSS. App styles written outside these layers always win, so
 * consumers never need specificity hacks to override us. Order (lowest to highest priority):
 * reset → theme → components → utilities.
 */
export const ds = globalLayer('ds');
export const reset = globalLayer({ parent: ds }, 'reset');
export const theme = globalLayer({ parent: ds }, 'theme');
export const components = globalLayer({ parent: ds }, 'components');
export const utilities = globalLayer({ parent: ds }, 'utilities');
