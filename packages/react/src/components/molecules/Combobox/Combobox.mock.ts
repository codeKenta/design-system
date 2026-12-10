import type { ComboboxProps } from './Combobox';

/** Placeholder copy for each text prop. Used by stories, and to preview a generated layout before it has copy. */
export const comboboxMock = {
  placeholder: 'Search fonts',
  emptyMessage: 'No fonts match',
  options: [
    { value: 'inter', label: 'Inter', description: 'Sans-serif' },
    { value: 'geist', label: 'Geist', description: 'Sans-serif' },
    { value: 'geist-mono', label: 'Geist Mono', description: 'Monospace' },
    { value: 'fraunces', label: 'Fraunces', description: 'Serif' },
    { value: 'source-serif', label: 'Source Serif 4', description: 'Serif' },
    { value: 'jetbrains-mono', label: 'JetBrains Mono', description: 'Monospace' },
    { value: 'space-grotesk', label: 'Space Grotesk', description: 'Sans-serif' },
    { value: 'playfair', label: 'Playfair Display', description: 'Display', disabled: true },
  ],
} satisfies Partial<ComboboxProps>;
