import { componentManifest, validateTree, type UiNode } from './manifest';
import { componentSchemas } from './schemas';

const entries = Object.values(componentManifest.components);
const names = new Set(Object.keys(componentManifest.components));

describe('componentManifest', () => {
  it('has an entry for every registered component', () => {
    for (const name of Object.keys(componentSchemas)) expect(names.has(name), name).toBe(true);
  });

  it('is plain JSON', () => {
    expect(JSON.parse(JSON.stringify(componentManifest))).toEqual(componentManifest);
  });

  it('describes every component, slot, icon and event', () => {
    for (const entry of entries) {
      expect(entry.description, entry.name).toBeTruthy();
      for (const [key, spec] of [
        ...Object.entries(entry.slots),
        ...Object.entries(entry.icons),
        ...Object.entries(entry.events),
      ])
        expect(spec.description, `${entry.name}.${key}`).toBeTruthy();
      if (entry.children.kind !== 'none') expect(entry.children.description).toBeTruthy();
    }
  });

  it('only names known components in allowed lists, and every part is allowed somewhere', () => {
    const allowedNames = new Set<string>();
    for (const entry of entries)
      for (const spec of [entry.children, ...Object.values(entry.slots)])
        if ('allowed' in spec && spec.allowed !== 'any')
          for (const name of spec.allowed) {
            expect(names.has(name), `${entry.name} allows ${name}`).toBe(true);
            allowedNames.add(name);
          }
    for (const entry of entries.filter((e) => e.partOf !== undefined))
      expect(allowedNames.has(entry.name), entry.name).toBe(true);
  });

  it('keeps handlers and icons out of the props schemas', () => {
    for (const entry of entries) {
      const props = Object.keys(entry.props['properties'] ?? {});
      for (const key of [...Object.keys(entry.events), ...Object.keys(entry.icons)])
        expect(props, `${entry.name}.${key}`).not.toContain(key);
    }
  });
});

describe('validateTree', () => {
  const form: UiNode = {
    component: 'Card',
    props: { title: 'Sign up', headingAs: 'h2' },
    children: [
      {
        component: 'Stack',
        props: { gap: { base: 'sm', md: 'md' } },
        children: [
          {
            component: 'FormField',
            props: { label: 'Email', hint: 'We never share it.' },
            children: [{ component: 'Input', props: { type: 'email' } }],
          },
          {
            component: 'Text',
            children: [
              'By signing up you accept the ',
              { component: 'Link', props: { href: '/terms' }, children: ['terms'] },
              '.',
            ],
          },
        ],
      },
    ],
    slots: {
      footer: [
        { component: 'Button', props: { iconEnd: 'ArrowRight' }, children: ['Create account'] },
      ],
    },
  };

  it('accepts a valid tree, including parts in their parent', () => {
    expect(validateTree(form)).toEqual({ valid: true, issues: [] });
    const tabs: UiNode = {
      component: 'Tabs',
      props: { defaultValue: 'a' },
      children: [
        {
          component: 'TabList',
          props: { label: 'Plans' },
          children: [{ component: 'Tab', props: { value: 'a' }, children: ['Monthly'] }],
        },
        { component: 'TabPanel', props: { value: 'a' }, children: ['Billed monthly.'] },
      ],
    };
    expect(validateTree(tabs).issues).toEqual([]);
  });

  const issues = (tree: unknown) => validateTree(tree).issues;

  it('reports unknown components, node keys, props and bad values with paths', () => {
    expect(issues({ component: 'Carousel' })).toEqual([
      { path: '$.component', message: 'Unknown component "Carousel".' },
    ]);
    const found = issues({
      component: 'Button',
      props: { variant: 'huge', onClick: 'alert(1)' },
      children: ['Go'],
      style: {},
    });
    expect(found.map((i) => i.path)).toEqual(['$.style', '$.props.variant', '$.props']);
    expect(found[2]?.message).toMatch(/onClick/);
  });

  it('reports missing required props and icons', () => {
    expect(issues({ component: 'IconButton', props: {} }).map((i) => i.path)).toEqual([
      '$.props.icon',
      '$.props.label',
    ]);
    expect(issues({ component: 'Icon', props: { icon: 'search' } })[0]?.message).toMatch(
      /PascalCase/,
    );
  });

  it('enforces children: none, text only, allowed components and counts', () => {
    expect(issues({ component: 'Input', children: ['x'] })[0]?.message).toBe(
      'Input takes no children.',
    );
    expect(
      issues({
        component: 'Heading',
        props: { as: 'h2' },
        children: [{ component: 'Badge', children: ['x'] }],
      })[0]?.message,
    ).toBe('Heading takes text only.');
    const field = issues({
      component: 'FormField',
      props: { label: 'Email' },
      children: [{ component: 'Checkbox', props: { label: 'x' } }, { component: 'Input' }],
    });
    expect(field.map((i) => i.message)).toEqual([
      'FormField takes at most 1 here.',
      'Checkbox is not allowed here. Allowed: Input, Textarea, Select, Combobox, ColorField, Slider.',
    ]);
  });

  it('keeps parts inside their parent and checks slots', () => {
    expect(
      issues({
        component: 'Stack',
        children: [{ component: 'Tab', props: { value: 'a' }, children: ['A'] }],
      })[0],
    ).toEqual({
      path: '$.children[0].component',
      message: 'Tab is not allowed here. Allowed: any component (parts excluded).',
    });
    expect(issues({ component: 'Card', slots: { header: [] } })[0]?.message).toBe(
      'Card has no slot "header". Slots: footer.',
    );
    expect(issues({ component: 'Card', slots: { footer: ['Click'] } })[0]?.path).toBe(
      '$.slots.footer[0]',
    );
  });

  it('rejects components that cannot be placed in a tree, and non-nodes', () => {
    expect(issues({ component: 'Toast', props: { title: 'Saved' } })[0]?.message).toBe(
      'Toast cannot be placed in a tree; it is shown through ToastProvider.',
    );
    expect(issues('hello')[0]?.message).toMatch(/Expected a node/);
    expect(issues({ component: 'Box', children: 'x' })[0]?.message).toBe(
      'Children must be an array.',
    );
  });

  it('checks actions against the manifest events', () => {
    expect(
      issues({ component: 'Button', children: ['Go'], actions: { onClick: 'cart:add-item' } }),
    ).toEqual([]);
    expect(
      issues({ component: 'Badge', children: ['x'], actions: { onClick: 'x' } })[0]?.message,
    ).toBe('Badge has no event "onClick".');
    expect(
      issues({ component: 'Button', children: ['Go'], actions: { onClick: 'alert(1)' } })[0],
    ).toEqual({
      path: '$.actions.onClick',
      message: 'Expected an action name: a letter, then letters, digits or . : - _ (up to 64).',
    });
  });

  it('stops at a maximum depth', () => {
    let tree: UiNode = { component: 'Box' };
    for (let i = 0; i < 70; i++) tree = { component: 'Box', children: [tree] };
    expect(issues(tree).at(-1)?.message).toMatch(/nested deeper than 64/);
  });
});
