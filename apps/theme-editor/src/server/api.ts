import {
  applyEdits,
  brandInputs,
  BRANDS,
  EDITABLE_FIELDS,
  resolveTheme,
  themeToCss,
  type BrandInput,
} from '@ds/tokens';
import { Hono, type Context } from 'hono';
import { z } from 'zod';
import { fontPackage, themeFontCss, themeFonts } from '../fonts/fonts';
import { FONT_CATEGORIES, fontIndex, searchFonts } from './fonts';
import { AUTHORS, StoreError, type Issue, type ThemeStore } from './store';

/**
 * The theme API, for the editor and for agents alike. Themes are brand inputs; every change is
 * validated, resolved and stored as a new version. Errors are JSON `{ error, message, issues }`
 * with paths into the brand input, so a model can correct its request.
 *
 * GET    /api/themes                     list
 * POST   /api/themes                     create: { name, from } (copy of a preset) or { brand }
 * GET    /api/themes/:id                 the theme's brand at its current version
 * PATCH  /api/themes/:id                 { baseVersion, edits: [{ path, value }] } (see /api/fields)
 * PUT    /api/themes/:id                 { baseVersion, brand }: replace the whole brand
 * DELETE /api/themes/:id
 * GET    /api/themes/:id/versions        history, newest first
 * GET    /api/themes/:id/versions/:v     the brand at a version
 * POST   /api/themes/:id/revert          { baseVersion, version }: new version with an old brand
 * GET    /api/themes/:id/css             the theme's CSS (?version=n, ?download=1, ?fonts=cdn)
 * GET    /api/fields                     every editable field and its control
 * GET    /api/fonts                      Fontsource fonts for font fields (?q=, ?category=)
 * GET    /api/presets                    the shipped brands a theme can start from
 */

const author = z.enum(AUTHORS).optional().describe('Who makes the change. Defaults to person.');
const message = z.string().max(500).optional().describe('Why, shown in the version history.');
const baseVersion = z.number().int().positive();

const createBody = z.union([
  z.strictObject({
    name: z.string(),
    from: z.enum(BRANDS),
    author,
    message,
  }),
  z.strictObject({ brand: z.unknown(), author, message }),
]);
const editBody = z.strictObject({
  baseVersion,
  edits: z
    .array(z.strictObject({ path: z.string(), value: z.string().nullable() }))
    .min(1)
    .max(200),
  author,
  message,
});
const replaceBody = z.strictObject({ baseVersion, brand: z.unknown(), author, message });
const revertBody = z.strictObject({ baseVersion, version: z.number().int().positive(), author });

const STATUS = { not_found: 404, conflict: 409, invalid: 422, name_taken: 409 } as const;

function problem(
  c: Context,
  status: 400 | 404 | 409 | 422,
  error: string,
  text: string,
  issues: Issue[] = [],
) {
  return c.json({ error, message: text, issues }, status);
}

async function body<T>(c: Context, schema: z.ZodType<T>): Promise<T> {
  let raw: unknown;
  try {
    raw = await c.req.json();
  } catch {
    throw new StoreError('invalid', 'The request body must be JSON.');
  }
  const parsed = schema.safeParse(raw);
  if (!parsed.success)
    throw new StoreError(
      'invalid',
      'The request body is not valid.',
      parsed.error.issues.map((issue) => ({ path: issue.path.join('.'), message: issue.message })),
    );
  return parsed.data;
}

const versionParam = (value: string | undefined): number => {
  const version = Number(value);
  if (!Number.isInteger(version) || version < 1)
    throw new StoreError('invalid', 'A version is a positive whole number.', [
      { path: 'version', message: `Got "${String(value)}".` },
    ]);
  return version;
};

/** The API, reading the store per request (so tests and the app can pass their own). */
export function createApi(store: () => ThemeStore) {
  const api = new Hono().basePath('/api');

  api.onError((error, c) => {
    if (error instanceof StoreError)
      return problem(c, STATUS[error.code], error.code, error.message, error.issues);
    console.error(error);
    return c.json({ error: 'internal', message: 'Something went wrong.', issues: [] }, 500);
  });
  api.notFound((c) => problem(c, 404, 'not_found', 'No such endpoint. See GET /api for the list.'));

  api.get('/', (c) =>
    c.json({
      endpoints: [
        'GET /api/themes',
        'POST /api/themes',
        'GET /api/themes/:id',
        'PATCH /api/themes/:id',
        'PUT /api/themes/:id',
        'DELETE /api/themes/:id',
        'GET /api/themes/:id/versions',
        'GET /api/themes/:id/versions/:version',
        'POST /api/themes/:id/revert',
        'GET /api/themes/:id/css',
        'GET /api/fields',
        'GET /api/fonts',
        'GET /api/presets',
      ],
    }),
  );

  api.get('/fields', (c) => c.json({ fields: EDITABLE_FIELDS }));
  api.get('/fonts', (c) => {
    const category = c.req.query('category');
    if (category !== undefined && !(FONT_CATEGORIES as readonly string[]).includes(category))
      throw new StoreError('invalid', 'Unknown font category.', [
        { path: 'category', message: `One of: ${FONT_CATEGORIES.join(', ')}.` },
      ]);
    const fonts = searchFonts(c.req.query('q'), category as (typeof FONT_CATEGORIES)[number]);
    return c.json({
      fonts,
      usage:
        'Set a font field to a stack that starts with the family, e.g. "Inter", system-ui, sans-serif.',
    });
  });
  api.get('/presets', (c) =>
    c.json({ presets: BRANDS.map((name) => ({ name, brand: brandInputs[name] })) }),
  );

  api.get('/themes', (c) => c.json({ themes: store().list() }));

  api.post('/themes', async (c) => {
    const input = await body(c, createBody);
    const brand =
      'from' in input
        ? { ...structuredClone(brandInputs[input.from]), name: input.name }
        : input.brand;
    const theme = store().create({
      brand: brand as BrandInput,
      author: input.author ?? 'person',
      message: input.message ?? ('from' in input ? `Created from ${input.from}` : 'Created'),
    });
    return c.json({ theme }, 201);
  });

  api.get('/themes/:id', (c) => c.json({ theme: store().get(c.req.param('id')) }));

  api.patch('/themes/:id', async (c) => {
    const id = c.req.param('id');
    const input = await body(c, editBody);
    const current = store().get(id);
    const result = applyEdits(current.brand, input.edits);
    if (!result.ok) throw new StoreError('invalid', 'The edits were not applied.', result.issues);
    const theme = store().update(id, input.baseVersion, {
      brand: result.brand,
      author: input.author ?? 'person',
      message: input.message ?? input.edits.map((edit) => edit.path).join(', '),
    });
    return c.json({ theme, adjustments: result.resolved.adjustments });
  });

  api.put('/themes/:id', async (c) => {
    const input = await body(c, replaceBody);
    const theme = store().update(c.req.param('id'), input.baseVersion, {
      brand: input.brand as BrandInput,
      author: input.author ?? 'person',
      message: input.message ?? 'Replaced',
    });
    return c.json({ theme });
  });

  api.delete('/themes/:id', (c) => {
    store().delete(c.req.param('id'));
    return c.body(null, 204);
  });

  api.get('/themes/:id/versions', (c) => c.json({ versions: store().versions(c.req.param('id')) }));

  api.get('/themes/:id/versions/:version', (c) =>
    c.json({ version: store().version(c.req.param('id'), versionParam(c.req.param('version'))) }),
  );

  api.post('/themes/:id/revert', async (c) => {
    const input = await body(c, revertBody);
    const theme = store().revert(c.req.param('id'), input.baseVersion, input.version, input.author);
    return c.json({ theme });
  });

  api.get('/themes/:id/css', (c) => {
    const id = c.req.param('id');
    const query = c.req.query('version');
    const brand =
      query === undefined ? store().get(id).brand : store().version(id, versionParam(query)).brand;
    const { theme } = resolveTheme(brand);
    const fonts = [...themeFonts(theme, fontIndex).keys()];
    const fontsQuery = c.req.query('fonts');
    if (fontsQuery !== undefined && fontsQuery !== 'cdn')
      throw new StoreError('invalid', 'fonts can only be "cdn".', [
        { path: 'fonts', message: 'Use ?fonts=cdn to include @font-face rules, or leave it out.' },
      ]);
    const headers: Record<string, string> = { 'Content-Type': 'text/css; charset=utf-8' };
    if (c.req.query('download') !== undefined)
      headers['Content-Disposition'] = `attachment; filename="${brand.name}.css"`;
    const header = [`/* Theme "${brand.name}", generated by the theme editor.`];
    const [first] = fonts;
    if (first)
      header.push(
        fontsQuery === 'cdn'
          ? ' * Fonts load from the jsDelivr CDN (Fontsource). To self-host, drop the @font-face rules,'
          : ' * Fonts are not included. To self-host them from Fontsource,',
        ` *   npm install ${fonts.map(fontPackage).join(' ')}`,
        ` * and import each package once in your app, e.g. import '${fontPackage(first)}';`,
      );
    header.push(' */');
    const fontCss = fontsQuery === 'cdn' ? themeFontCss(theme, fontIndex) : '';
    return c.body(`${header.join('\n')}\n${fontCss}${themeToCss(theme)}`, 200, headers);
  });

  return api;
}
