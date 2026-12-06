// Writes dist/brand-input.schema.json, the JSON Schema a theme generator fills in.
import { writeFileSync } from 'node:fs';

const { brandInputJsonSchema } = await import('../dist/index.js');
writeFileSync(
  new URL('../dist/brand-input.schema.json', import.meta.url),
  `${JSON.stringify(brandInputJsonSchema(), null, 2)}\n`,
);
console.log('Wrote dist/brand-input.schema.json');
