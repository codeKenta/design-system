import { readFileSync } from 'node:fs';
import path from 'node:path';
import { expect, test } from '@playwright/test';
import { THEME_MATRIX } from '../.storybook/theme-matrix.ts';

type IndexEntry = { id: string; type: 'story' | 'docs'; tags?: string[] };

/** Stories come from the built Storybook's index, so new stories are covered automatically. */
const index = JSON.parse(
  readFileSync(path.join(import.meta.dirname, '../storybook-static/index.json'), 'utf8'),
) as { entries: Record<string, IndexEntry> };

/** Render phases from `completed` on: the play function and animations have finished. */
const DONE_PHASES = ['completed', 'afterEach'];
const BLOCK_VIEWPORTS = { wide: { width: 1280, height: 800 }, narrow: { width: 390, height: 844 } };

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
        // Wait until Storybook has rendered the story, run its play function and let animations
        // settle (the `completed` phase, when it emits STORY_RENDERED). Waiting only for the root
        // element could capture a story mid-play under load.
        const phase = await page.waitForFunction((done) => {
          const render = (
            window as { __STORYBOOK_PREVIEW__?: { currentRender?: { phase?: string } } }
          ).__STORYBOOK_PREVIEW__?.currentRender;
          const current = render?.phase;
          return current !== undefined && (done.includes(current) || current === 'errored')
            ? current
            : false;
        }, DONE_PHASES);
        expect(await phase.jsonValue(), 'story render phase').not.toBe('errored');
        await page.evaluate(() => document.fonts.ready);
        if (!story.tags?.includes('block')) {
          await expect(page).toHaveScreenshot(`${story.id}--${brand}-${mode}.png`);
          return;
        }
        // Blocks are page sections: capture the whole block on a desktop and on a phone, so
        // both the wide and the narrow layout are covered.
        for (const [name, viewport] of Object.entries(BLOCK_VIEWPORTS)) {
          await page.setViewportSize(viewport);
          await expect(page).toHaveScreenshot(`${story.id}--${brand}-${mode}--${name}.png`, {
            fullPage: true,
          });
        }
      });
    }
  });
}
