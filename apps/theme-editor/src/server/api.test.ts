import { brandInputs, type BrandInput } from '@ds/tokens';
import { createApi } from './api';
import type { EditableField } from '@ds/tokens';
import type { Issue, ThemeRecord, ThemeSummary, VersionRecord, VersionSummary } from './store';
import { ThemeStore } from './store';

/** Every field the API's JSON responses use; each test reads the ones its response has. */
interface Body {
  theme: ThemeRecord;
  themes: ThemeSummary[];
  versions: VersionSummary[];
  version: VersionRecord;
  error: string;
  message: string;
  issues: Issue[];
  endpoints: string[];
  fields: EditableField[];
  presets: { name: string }[];
  fonts: { id: string; category: string }[];
}

let store: ThemeStore;
let clock = 0;
const api = createApi(() => store);

beforeEach(() => {
  clock = 0;
  store = new ThemeStore(':memory:', {
    now: () => new Date(Date.UTC(2026, 11, 9, 12, 0, clock++)),
  });
});
afterEach(() => {
  store.close();
});

async function call(method: string, path: string, body?: unknown) {
  const response = await api.request(path, {
    method,
    ...(body === undefined
      ? {}
      : { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }),
  });
  const text = await response.text();
  return {
    status: response.status,
    headers: response.headers,
    text,
    json: () => JSON.parse(text) as Body,
  };
}

const create = (name = 'acme', from = 'fjord') => call('POST', '/api/themes', { name, from });

const paths = (issues: Issue[]) => issues.map((issue) => issue.path);

describe('theme API', () => {
  it('creates a theme from a preset and lists it', async () => {
    const created = await create();
    expect(created.status).toBe(201);
    const { theme } = created.json();
    expect(theme).toMatchObject({ id: 'acme', name: 'acme', version: 1 });
    expect(theme.brand.seeds).toEqual(brandInputs.fjord.seeds);
    const list = (await call('GET', '/api/themes')).json();
    expect(list.themes.map((summary) => summary.id)).toEqual(['acme']);
  });

  it('creates a theme from a full brand and refuses a taken name or an invalid brand', async () => {
    const brand: BrandInput = { ...brandInputs.ember, name: 'workshop' };
    expect((await call('POST', '/api/themes', { brand })).status).toBe(201);
    const taken = await call('POST', '/api/themes', { brand });
    expect(taken.status).toBe(409);
    expect(taken.json().error).toBe('name_taken');
    const invalid = await call('POST', '/api/themes', {
      brand: { ...brand, name: 'other', shape: 'blobby' },
    });
    expect(invalid.status).toBe(422);
    expect(paths(invalid.json().issues)).toEqual(['shape']);
  });

  it('applies edits as a new version, with a message from the edited paths', async () => {
    await create();
    const edited = await call('PATCH', '/api/themes/acme', {
      baseVersion: 1,
      edits: [
        { path: 'seeds.primary', value: '#7c3aed' },
        { path: 'overrides.semantic.radius.control', value: '0.75rem' },
      ],
      author: 'agent',
    });
    expect(edited.status).toBe(200);
    const { theme } = edited.json();
    expect(theme.version).toBe(2);
    expect(theme.brand.overrides).toEqual({ semantic: { radius: { control: '0.75rem' } } });
    const { versions } = (await call('GET', '/api/themes/acme/versions')).json();
    expect(versions[0]).toMatchObject({
      version: 2,
      author: 'agent',
      message: 'seeds.primary, overrides.semantic.radius.control',
    });
  });

  it('refuses edits on a stale version, and invalid edits, with paths', async () => {
    await create();
    await call('PATCH', '/api/themes/acme', {
      baseVersion: 1,
      edits: [{ path: 'shape', value: 'sharp' }],
    });
    const stale = await call('PATCH', '/api/themes/acme', {
      baseVersion: 1,
      edits: [{ path: 'shape', value: 'soft' }],
    });
    expect(stale.status).toBe(409);
    expect(stale.json().error).toBe('conflict');
    const invalid = await call('PATCH', '/api/themes/acme', {
      baseVersion: 2,
      edits: [{ path: 'overrides.semantic.space.md', value: '13px' }],
    });
    expect(invalid.status).toBe(422);
    expect(paths(invalid.json().issues)).toEqual(['overrides.semantic.space.md']);
    const malformed = await call('PATCH', '/api/themes/acme', { edits: [] });
    expect(malformed.status).toBe(422);
    expect(paths(malformed.json().issues)).toEqual(['baseVersion', 'edits']);
  });

  it('reverts by adding a version with the old brand', async () => {
    await create();
    await call('PATCH', '/api/themes/acme', {
      baseVersion: 1,
      edits: [{ path: 'shape', value: 'sharp' }],
    });
    const { theme } = (
      await call('POST', '/api/themes/acme/revert', { baseVersion: 2, version: 1 })
    ).json();
    expect(theme.version).toBe(3);
    expect(theme.brand.shape).toBe(brandInputs.fjord.shape);
    const old = (await call('GET', '/api/themes/acme/versions/2')).json();
    expect(old.version.brand.shape).toBe('sharp');
  });

  it('serves the theme CSS, for any version, and as a download', async () => {
    await create();
    const css = await call('GET', '/api/themes/acme/css');
    expect(css.headers.get('Content-Type')).toContain('text/css');
    expect(css.text).toContain('[data-ds-brand="acme"][data-ds-mode="light"]');
    expect(css.text).toContain('--ds-color-primary:');
    const download = await call('GET', '/api/themes/acme/css?version=1&download=1');
    expect(download.headers.get('Content-Disposition')).toBe('attachment; filename="acme.css"');
    expect((await call('GET', '/api/themes/acme/css?version=9')).status).toBe(404);
  });

  it('lists Fontsource fonts by query and category, and refuses an unknown category', async () => {
    const { fonts } = (await call('GET', '/api/fonts?q=playfair')).json();
    expect(fonts.map((font) => font.id)).toContain('playfair-display');
    const mono = (await call('GET', '/api/fonts?category=monospace')).json();
    expect(mono.fonts.every((font) => font.category === 'monospace')).toBe(true);
    const bad = await call('GET', '/api/fonts?category=comic');
    expect(bad.status).toBe(422);
    expect(paths(bad.json().issues)).toEqual(['category']);
  });

  it('names the fonts to install in the CSS, and includes CDN @font-face rules on request', async () => {
    await create('studio', 'saasy');
    const plain = await call('GET', '/api/themes/studio/css');
    expect(plain.text).toContain(
      'npm install @fontsource-variable/geist @fontsource-variable/geist-mono',
    );
    expect(plain.text).not.toContain('@font-face');
    const cdn = await call('GET', '/api/themes/studio/css?fonts=cdn');
    expect(cdn.text).toContain('@font-face');
    expect(cdn.text).toContain('https://cdn.jsdelivr.net/fontsource/fonts/geist:vf@latest/');
    expect(cdn.text.indexOf('@font-face')).toBeLessThan(cdn.text.indexOf('--ds-color-primary'));
    expect((await call('GET', '/api/themes/studio/css?fonts=all')).status).toBe(422);
  });

  it('replaces and deletes themes, and answers unknown ids with 404', async () => {
    await create();
    const replaced = await call('PUT', '/api/themes/acme', {
      baseVersion: 1,
      brand: { ...brandInputs.saasy, name: 'acme' },
    });
    expect(replaced.json().theme.brand.seeds.primary).toBe(brandInputs.saasy.seeds.primary);
    const renamed = await call('PUT', '/api/themes/acme', {
      baseVersion: 2,
      brand: brandInputs.saasy,
    });
    expect(renamed.status).toBe(422);
    expect((await call('DELETE', '/api/themes/acme')).status).toBe(204);
    expect((await call('GET', '/api/themes/acme')).status).toBe(404);
  });

  it('describes itself for agents: endpoints, editable fields and presets', async () => {
    expect((await call('GET', '/api')).json().endpoints).toContain('PATCH /api/themes/:id');
    const { fields } = (await call('GET', '/api/fields')).json();
    expect(fields.find((field) => field.path === 'seeds.primary')?.control).toEqual({
      kind: 'color',
    });
    const { presets } = (await call('GET', '/api/presets')).json();
    expect(presets.map((preset) => preset.name)).toContain('saasy');
    expect((await call('GET', '/api/nope')).status).toBe(404);
  });
});
