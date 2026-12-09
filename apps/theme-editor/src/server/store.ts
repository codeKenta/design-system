import { DatabaseSync } from 'node:sqlite';
import { brandInputSchema, resolveTheme, ThemeResolutionError, type BrandInput } from '@ds/tokens';

/**
 * Themes and their version history in SQLite. A theme is stored as its brand input (seeds,
 * choices and overrides), never as CSS: CSS is generated from it on request, so it cannot drift
 * from what was edited. Every change adds a version, so a person or an agent can see what changed
 * and go back.
 */

/** Who made a change. People and agents share the store; sign-in comes later. */
export const AUTHORS = ['person', 'agent'] as const;
export type Author = (typeof AUTHORS)[number];

export interface ThemeSummary {
  id: string;
  name: string;
  version: number;
  createdAt: string;
  updatedAt: string;
}

export interface ThemeRecord extends ThemeSummary {
  brand: BrandInput;
}

export interface VersionSummary {
  version: number;
  author: Author;
  message: string;
  createdAt: string;
}

export interface VersionRecord extends VersionSummary {
  brand: BrandInput;
}

export interface Issue {
  path: string;
  message: string;
}

export type StoreErrorCode = 'not_found' | 'conflict' | 'invalid' | 'name_taken';

export class StoreError extends Error {
  constructor(
    readonly code: StoreErrorCode,
    message: string,
    readonly issues: Issue[] = [],
  ) {
    super(message);
    this.name = 'StoreError';
  }
}

/** A change to record: the full brand after the change, who made it and why. */
export interface Change {
  brand: BrandInput;
  author?: Author;
  message?: string;
}

const SCHEMA = `
  CREATE TABLE IF NOT EXISTS themes (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL UNIQUE,
    version INTEGER NOT NULL,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS versions (
    theme_id TEXT NOT NULL REFERENCES themes(id) ON DELETE CASCADE,
    version INTEGER NOT NULL,
    brand TEXT NOT NULL,
    author TEXT NOT NULL,
    message TEXT NOT NULL,
    created_at TEXT NOT NULL,
    PRIMARY KEY (theme_id, version)
  );
`;

interface ThemeRow {
  id: string;
  name: string;
  version: number;
  created_at: string;
  updated_at: string;
}

interface VersionRow {
  version: number;
  brand: string;
  author: Author;
  message: string;
  created_at: string;
}

const summary = (row: ThemeRow): ThemeSummary => ({
  id: row.id,
  name: row.name,
  version: row.version,
  createdAt: row.created_at,
  updatedAt: row.updated_at,
});

const versionSummary = (row: VersionRow): VersionSummary => ({
  version: row.version,
  author: row.author,
  message: row.message,
  createdAt: row.created_at,
});

/**
 * Checks that a brand is valid and resolves to an accessible theme, so the store only ever holds
 * themes that work. Returns the parsed brand.
 */
export function checkBrand(brand: unknown): BrandInput {
  const parsed = brandInputSchema.safeParse(brand);
  if (!parsed.success)
    throw new StoreError(
      'invalid',
      'The brand is not valid.',
      parsed.error.issues.map((issue) => ({ path: issue.path.join('.'), message: issue.message })),
    );
  const input = parsed.data as BrandInput;
  try {
    resolveTheme(input);
  } catch (error) {
    if (error instanceof ThemeResolutionError)
      throw new StoreError('invalid', 'The brand does not resolve to a valid theme.', error.issues);
    throw error;
  }
  return input;
}

export class ThemeStore {
  readonly #db: DatabaseSync;
  readonly #now: () => Date;

  /** `path` is a file, or `:memory:` for tests. */
  constructor(path: string, options: { now?: () => Date } = {}) {
    this.#db = new DatabaseSync(path);
    this.#db.exec('PRAGMA foreign_keys = ON; PRAGMA journal_mode = WAL;');
    this.#db.exec(SCHEMA);
    this.#now = options.now ?? (() => new Date());
  }

  close(): void {
    this.#db.close();
  }

  list(): ThemeSummary[] {
    const rows = this.#db
      .prepare('SELECT * FROM themes ORDER BY updated_at DESC, name')
      .all() as unknown as ThemeRow[];
    return rows.map(summary);
  }

  #row(id: string): ThemeRow {
    const row = this.#db.prepare('SELECT * FROM themes WHERE id = ?').get(id) as unknown as
      ThemeRow | undefined;
    if (!row) throw new StoreError('not_found', `No theme with id "${id}".`);
    return row;
  }

  get(id: string): ThemeRecord {
    const row = this.#row(id);
    return { ...summary(row), brand: this.version(id, row.version).brand };
  }

  /** Creates a theme at version 1. Its id is the brand's name, which must be unused. */
  create(change: Change): ThemeRecord {
    const brand = checkBrand(change.brand);
    const now = this.#now().toISOString();
    const existing = this.#db.prepare('SELECT id FROM themes WHERE name = ?').get(brand.name);
    if (existing)
      throw new StoreError('name_taken', `A theme named "${brand.name}" already exists.`, [
        { path: 'name', message: 'Pick another name.' },
      ]);
    this.#transaction(() => {
      this.#db
        .prepare(
          'INSERT INTO themes (id, name, version, created_at, updated_at) VALUES (?, ?, 1, ?, ?)',
        )
        .run(brand.name, brand.name, now, now);
      this.#insertVersion(brand.name, 1, brand, change, now);
    });
    return this.get(brand.name);
  }

  /**
   * Records a new version. `baseVersion` must be the theme's current version, so two editors (a
   * person and an agent, say) never overwrite each other's changes unseen. The name cannot change.
   */
  update(id: string, baseVersion: number, change: Change): ThemeRecord {
    const row = this.#row(id);
    if (row.version !== baseVersion)
      throw new StoreError(
        'conflict',
        `The theme is at version ${String(row.version)}, not ${String(baseVersion)}. Load it again and reapply the change.`,
      );
    const brand = checkBrand(change.brand);
    if (brand.name !== row.name)
      throw new StoreError('invalid', 'The name of a theme cannot change.', [
        { path: 'name', message: `Keep "${row.name}".` },
      ]);
    const now = this.#now().toISOString();
    const version = row.version + 1;
    this.#transaction(() => {
      this.#insertVersion(id, version, brand, change, now);
      this.#db
        .prepare('UPDATE themes SET version = ?, updated_at = ? WHERE id = ?')
        .run(version, now, id);
    });
    return this.get(id);
  }

  /** Records a new version with the brand of an earlier one. History is never rewritten. */
  revert(
    id: string,
    baseVersion: number,
    toVersion: number,
    author: Author = 'person',
  ): ThemeRecord {
    const target = this.version(id, toVersion);
    return this.update(id, baseVersion, {
      brand: target.brand,
      author,
      message: `Back to version ${String(toVersion)}`,
    });
  }

  delete(id: string): void {
    this.#row(id);
    this.#db.prepare('DELETE FROM themes WHERE id = ?').run(id);
  }

  /** Every version, newest first. */
  versions(id: string): VersionSummary[] {
    this.#row(id);
    const rows = this.#db
      .prepare('SELECT * FROM versions WHERE theme_id = ? ORDER BY version DESC')
      .all(id) as unknown as VersionRow[];
    return rows.map(versionSummary);
  }

  version(id: string, version: number): VersionRecord {
    const row = this.#db
      .prepare('SELECT * FROM versions WHERE theme_id = ? AND version = ?')
      .get(id, version) as unknown as VersionRow | undefined;
    if (!row) throw new StoreError('not_found', `Theme "${id}" has no version ${String(version)}.`);
    return { ...versionSummary(row), brand: JSON.parse(row.brand) as BrandInput };
  }

  #insertVersion(id: string, version: number, brand: BrandInput, change: Change, now: string) {
    this.#db
      .prepare(
        'INSERT INTO versions (theme_id, version, brand, author, message, created_at) VALUES (?, ?, ?, ?, ?, ?)',
      )
      .run(
        id,
        version,
        JSON.stringify(brand),
        change.author ?? 'person',
        change.message ?? '',
        now,
      );
  }

  #transaction(work: () => void) {
    this.#db.exec('BEGIN');
    try {
      work();
      this.#db.exec('COMMIT');
    } catch (error) {
      this.#db.exec('ROLLBACK');
      throw error;
    }
  }
}
