// Writes dist/manifest.json from the built manifest entry, for tools that read JSON rather than
// import JavaScript (e.g. a model's system prompt or a non-JS renderer).
import { writeFileSync } from 'node:fs';

const { componentManifest } = await import('../dist/manifest.js');
writeFileSync(
  new URL('../dist/manifest.json', import.meta.url),
  `${JSON.stringify(componentManifest, null, 2)}\n`,
);
console.log(
  `Wrote dist/manifest.json: ${String(Object.keys(componentManifest.components).length)} entries.`,
);
