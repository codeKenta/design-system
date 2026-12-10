import { mkdirSync } from 'node:fs';
import path from 'node:path';
import { ThemeStore } from './store';

/**
 * The app's store: one SQLite file, by default `.data/themes.db` in the app folder (gitignored),
 * or THEME_EDITOR_DB. Kept on `globalThis` so Next's dev reloads reuse the connection.
 */
const globalStore = globalThis as { __themeStore?: ThemeStore };

export function getStore(): ThemeStore {
  if (!globalStore.__themeStore) {
    const file = process.env['THEME_EDITOR_DB'] ?? path.join(process.cwd(), '.data', 'themes.db');
    mkdirSync(path.dirname(file), { recursive: true });
    globalStore.__themeStore = new ThemeStore(file);
  }
  return globalStore.__themeStore;
}
