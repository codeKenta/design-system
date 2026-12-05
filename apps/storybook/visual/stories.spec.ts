import { readFileSync } from 'node:fs';
import path from 'node:path';
import { expect, test } from '@playwright/test';
import { THEME_MATRIX } from '../.storybook/theme-matrix.ts';

type IndexEntry = { id: string; type: 'story' | 'docs'; tags?: string[] };

/** Stories come from the built Storybook's index, so new stories are covered automatically. */
const index = JSON.parse(
  readFileSync(path.join(import.meta.dirname, '../storybook-static/index.json'), 'utf8'),
) as { entries: Record<string, IndexEntry> };

const stories = Object.values(index.entries).filter(
  (entry) => entry.type === 'story' && !entry.tags?.includes('no-visual'),
);

for (const { brand, mode } of THEME_MATRIX) {
  test.describe(`${brand}-${mode}`, () => {
    for (const story of stories) {
      test(story.id, async ({ page }) => {
        await page.goto(
          `/iframe.html?id=${story.id}&viewMode=story&globals=brand:${brand};mode:${mode}`,
        );
        await page.locator('#storybook-root').waitFor({ state: 'attached' });
        await page.evaluate(() => document.fonts.ready);
        await expect(page).toHaveScreenshot(`${story.id}--${brand}-${mode}.png`);
      });
    }
  });
}
