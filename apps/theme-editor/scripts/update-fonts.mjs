// Refreshes src/fonts/fontsource.json from the Fontsource API: `pnpm --filter @ds/theme-editor fonts:update`.
// The list is committed so the editor, its API and its tests work offline and the same every time.
import { writeFile } from 'node:fs/promises';

const API = 'https://api.fontsource.org/v1/fonts';
const OUT = new URL('../src/fonts/fontsource.json', import.meta.url);
/** Same as FONT_FAMILY_PATTERN in @ds/tokens: a family must fit in a font stack. */
const FAMILY = /^[A-Za-z0-9 _-]{1,80}$/;

const response = await fetch(API);
if (!response.ok) throw new Error(`${API} answered ${String(response.status)}`);
const all = await response.json();

const fonts = all
  // Icon fonts are not text; the editor and its previews are Latin text.
  .filter((font) => font.category !== 'icons' && font.subsets.includes('latin'))
  .filter((font) => FAMILY.test(font.family))
  .map((font) => ({
    id: font.id,
    family: font.family,
    category: font.category,
    weights: font.weights,
    variable: font.variable,
    italic: font.styles.includes('italic'),
  }))
  .sort((a, b) => a.family.localeCompare(b.family));

// One font per line, so a refresh shows as a readable diff. Prettier skips the file.
await writeFile(OUT, `[\n${fonts.map((font) => `  ${JSON.stringify(font)}`).join(',\n')}\n]\n`);
console.log(`Wrote ${String(fonts.length)} of ${String(all.length)} fonts to ${OUT.pathname}`);
