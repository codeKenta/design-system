// Writes the build-time stylesheets to dist/css: base.css, one file per brand, and themes.css
// (base + every brand). Uses the same functions as runtime injection, so they cannot diverge.
import { mkdirSync, writeFileSync } from 'node:fs';
import { baseStylesheet, BRANDS, getTheme, themeStylesheet } from '../dist/index.js';

const out = new URL('../dist/css/', import.meta.url);
mkdirSync(out, { recursive: true });

const base = baseStylesheet();
const brands = BRANDS.map((brand) => [brand, themeStylesheet(getTheme(brand))]);

writeFileSync(new URL('base.css', out), base);
for (const [brand, css] of brands) writeFileSync(new URL(`${brand}.css`, out), css);
writeFileSync(new URL('themes.css', out), [base, ...brands.map(([, css]) => css)].join('\n'));

console.log(`Wrote base.css, ${BRANDS.map((b) => `${b}.css`).join(', ')}, themes.css`);
