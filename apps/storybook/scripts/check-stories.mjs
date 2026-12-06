// House rule check: every component has a props schema, is registered in @ds/react/schemas, and
// has a story titled `Components/<Layer>/<Name>` whose controls come from its schema. Story files
// are the a11y test surface, so a missing story is a missing accessibility test. A component with
// a `<Name>.mock.ts` (placeholder copy) must be in @ds/react/mocks, and its story must use it.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const root = new URL('../../../', import.meta.url).pathname;
const componentsDir = join(root, 'packages/react/src/components');
const storiesDir = join(root, 'apps/storybook/stories');
const registry = readFileSync(join(root, 'packages/react/src/schemas.ts'), 'utf8');
const mockRegistry = readFileSync(join(root, 'packages/react/src/mocks.ts'), 'utf8');

const LAYERS = {
  primitives: 'Primitives',
  atoms: 'Atoms',
  molecules: 'Molecules',
  organisms: 'Organisms',
};
const problems = [];
let count = 0;

for (const [dir, title] of Object.entries(LAYERS)) {
  const layerDir = join(componentsDir, dir);
  if (!existsSync(layerDir)) continue;
  for (const name of readdirSync(layerDir, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => d.name)) {
    count++;
    const where = `${dir}/${name}`;
    if (!existsSync(join(layerDir, name, `${name}.tsx`)))
      problems.push(`${where}: missing ${name}.tsx`);
    if (!existsSync(join(layerDir, name, `${name}.schema.ts`)))
      problems.push(`${where}: missing ${name}.schema.ts`);
    if (!new RegExp(`\\b${name}: \\{ layer: '${dir}'`).test(registry))
      problems.push(`${where}: not registered in packages/react/src/schemas.ts as layer '${dir}'`);

    const story = join(storiesDir, title, `${name}.stories.tsx`);
    if (!existsSync(story)) {
      problems.push(`${where}: missing story apps/storybook/stories/${title}/${name}.stories.tsx`);
      continue;
    }
    const source = readFileSync(story, 'utf8');
    if (!source.includes(`title: 'Components/${title}/${name}'`))
      problems.push(`${where}: story title must be 'Components/${title}/${name}'`);
    if (!source.includes('controlsFromSchema('))
      problems.push(
        `${where}: story must build args/argTypes with controlsFromSchema() so every prop has a control`,
      );
    if (existsSync(join(layerDir, name, `${name}.mock.ts`))) {
      if (!mockRegistry.includes(`./components/${dir}/${name}/${name}.mock'`))
        problems.push(`${where}: ${name}.mock.ts is not exported from packages/react/src/mocks.ts`);
      if (!source.includes("from '@ds/react/mocks'"))
        problems.push(`${where}: story must take its copy from ${name}.mock.ts (@ds/react/mocks)`);
    }
  }
}

if (problems.length > 0) {
  console.error(`Story check failed:\n${problems.map((p) => `  - ${p}`).join('\n')}`);
  process.exit(1);
}
console.log(`Story check passed: ${String(count)} components, each with a schema and a story.`);
