import type { CSSProperties } from 'react';

/** Inline styles for the Foundations docs pages, built only from design-system variables. */
export const page: CSSProperties = {
  padding: 'var(--ds-space-lg)',
  display: 'grid',
  gap: 'var(--ds-space-xl)',
};

export const table: CSSProperties = {
  borderCollapse: 'collapse',
  width: '100%',
  fontSize: 'var(--ds-typography-body-sm-size)',
};

export const caption: CSSProperties = {
  textAlign: 'start',
  fontFamily: 'var(--ds-typography-heading4-family)',
  fontSize: 'var(--ds-typography-heading4-size)',
  fontWeight: 'var(--ds-typography-heading4-weight)',
  lineHeight: 'var(--ds-typography-heading4-line-height)',
  paddingBlockEnd: 'var(--ds-space-sm)',
};

export const cell: CSSProperties = {
  textAlign: 'start',
  padding: 'var(--ds-space-2xs) var(--ds-space-sm)',
  borderBlockEnd: 'var(--ds-border-width-default) solid var(--ds-color-border)',
  verticalAlign: 'middle',
};

export const mono: CSSProperties = {
  fontFamily: 'var(--ds-typography-code-family)',
  fontSize: 'var(--ds-typography-code-size)',
};

export const swatch: CSSProperties = {
  inlineSize: 'var(--ds-space-2xl)',
  blockSize: 'var(--ds-space-lg)',
  borderRadius: 'var(--ds-radius-control)',
  border: 'var(--ds-border-width-default) solid var(--ds-color-border-strong)',
};
