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

// Blocks: packages/blocks/src/<suite>/<group>/<Name>/. Each has a schema and a mock (blocks always
// show copy), is registered, and has a story at `Blocks/<Suite>/<Group>/<Name>` that uses both.
const blocksDir = join(root, 'packages/blocks/src');
const blockRegistry = readFileSync(join(blocksDir, 'schemas.ts'), 'utf8');
const blockMockRegistry = readFileSync(join(blocksDir, 'mocks.ts'), 'utf8');
const SUITES = ['generic'];
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const subdirs = (dir) =>
  existsSync(dir)
    ? readdirSync(dir, { withFileTypes: true })
        .filter((d) => d.isDirectory() && d.name !== 'shared')
        .map((d) => d.name)
    : [];
let blockCount = 0;
for (const suite of SUITES) {
  for (const group of subdirs(join(blocksDir, suite))) {
    for (const name of subdirs(join(blocksDir, suite, group))) {
      blockCount++;
      const dir = join(blocksDir, suite, group, name);
      const where = `blocks/${suite}/${group}/${name}`;
      for (const file of ['tsx', 'schema.ts', 'mock.ts', 'props.ts'].map((ext) => `${name}.${ext}`))
        if (!existsSync(join(dir, file))) problems.push(`${where}: missing ${file}`);
      if (!new RegExp(`\\b${name}: \\{ suite: '${suite}', group: '${group}'`).test(blockRegistry))
        problems.push(`${where}: not registered in packages/blocks/src/schemas.ts`);
      if (!blockMockRegistry.includes(`./${suite}/${group}/${name}/${name}.mock'`))
        problems.push(
          `${where}: ${name}.mock.ts is not exported from packages/blocks/src/mocks.ts`,
        );
      const title = `Blocks/${cap(suite)}/${cap(group)}/${name}`;
      const story = join(storiesDir, `${title}.stories.tsx`);
      if (!existsSync(story)) {
        problems.push(`${where}: missing story apps/storybook/stories/${title}.stories.tsx`);
        continue;
      }
      const source = readFileSync(story, 'utf8');
      if (!source.includes(`title: '${title}'`))
        problems.push(`${where}: story title must be '${title}'`);
      if (!source.includes('controlsFromSchema('))
        problems.push(`${where}: story must build args/argTypes with controlsFromSchema()`);
      if (!source.includes("from '@ds/blocks/mocks'"))
        problems.push(`${where}: story must take its copy from ${name}.mock.ts (@ds/blocks/mocks)`);
      if (!source.includes("tags: ['block']"))
        problems.push(
          `${where}: story must be tagged 'block' (full-page, wide and narrow screenshots)`,
        );
    }
  }
}

if (problems.length > 0) {
  console.error(`Story check failed:\n${problems.map((p) => `  - ${p}`).join('\n')}`);
  process.exit(1);
}
console.log(
  `Story check passed: ${String(count)} components and ${String(blockCount)} blocks, each with a schema and a story.`,
);
