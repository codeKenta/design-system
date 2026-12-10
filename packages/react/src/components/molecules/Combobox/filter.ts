import type { ComboboxOption } from './Combobox.schema';

const fold = (text: string) =>
  text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase();

/**
 * Options whose label or description contains every word of the query, ignoring case and
 * accents ("geist mo" finds "Geist Mono"). An empty query keeps every option.
 */
export function filterOptions(options: readonly ComboboxOption[], query: string): ComboboxOption[] {
  const words = fold(query).split(/\s+/).filter(Boolean);
  if (words.length === 0) return [...options];
  return options.filter((option) => {
    const haystack = fold(`${option.label} ${option.description ?? ''}`);
    return words.every((word) => haystack.includes(word));
  });
}
