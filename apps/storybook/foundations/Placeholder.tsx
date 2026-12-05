import type { ReactNode } from 'react';

/** Stand-in content for layout stories, coloured with a contrast-checked token pair. */
export function Placeholder({ children, grow = false }: { children: ReactNode; grow?: boolean }) {
  return (
    <div
      style={{
        padding: 'var(--ds-space-sm) var(--ds-space-md)',
        background: 'var(--ds-color-primary-subtle)',
        color: 'var(--ds-color-primary-text)',
        borderRadius: 'var(--ds-radius-control)',
        ...(grow && { minBlockSize: 'calc(var(--ds-space-3xl) * 1.5)' }),
      }}
    >
      {children}
    </div>
  );
}

export const items = (count: number, prefix = 'Item') =>
  Array.from({ length: count }, (_, i) => (
    <Placeholder key={i}>{`${prefix} ${String(i + 1)}`}</Placeholder>
  ));
