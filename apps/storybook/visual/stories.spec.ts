import { readFileSync } from 'node:fs';
import path from 'node:path';
import { expect, test, type Page } from '@playwright/test';
import { THEME_MATRIX } from '../.storybook/theme-matrix.ts';

type IndexEntry = { id: string; type: 'story' | 'docs'; tags?: string[] };

/** Stories come from the built Storybook's index, so new stories are covered automatically. */
const index = JSON.parse(
  readFileSync(path.join(import.meta.dirname, '../storybook-static/index.json'), 'utf8'),
) as { entries: Record<string, IndexEntry> };

/**
 * Render phases from `completed` on: the play function and animations have finished. `finished`
 * is the last one; a fast story can pass `completed` and `afterEach` between two polls.
 */
const DONE_PHASES = ['completed', 'afterEach', 'finished'];
const BLOCK_VIEWPORTS = { wide: { width: 1280, height: 800 }, narrow: { width: 390, height: 844 } };

const stories = Object.values(index.entries).filter(
  (entry) => entry.type === 'story' && !entry.tags?.includes('no-visual'),
);

/**
 * Opens a story and waits until Storybook has rendered it, run its play function and let
 * animations settle (the `completed` phase, when it emits STORY_RENDERED). Waiting only for the
 * root element could capture a story mid-play under load.
 */
async function openStory(page: Page, id: string, brand: string, mode: string) {
  await page.goto(`/iframe.html?id=${id}&viewMode=story&globals=brand:${brand};mode:${mode}`);
  const phase = await page.waitForFunction((done) => {
    const render = (window as { __STORYBOOK_PREVIEW__?: { currentRender?: { phase?: string } } })
      .__STORYBOOK_PREVIEW__?.currentRender;
    const current = render?.phase;
    return current !== undefined && (done.includes(current) || current === 'errored')
      ? current
      : false;
  }, DONE_PHASES);
  expect(await phase.jsonValue(), 'story render phase').not.toBe('errored');
  await page.evaluate(() => document.fonts.ready);
  // Load every image now (lazy ones too) and wait until each is decoded, so a screenshot never
  // shows a responsive picture before its source for this width has replaced what was painted.
  await page.evaluate(() => {
    for (const image of document.images) image.loading = 'eager';
  });
  await imagesReady(page);
}

/**
 * Waits until every image has loaded (`complete` with a size) and decoded, then for two frames,
 * so the screenshot shows each photo painted. `decode()` alone can settle before the picture's
 * chosen source has loaded.
 */
async function imagesReady(page: Page) {
  await page.waitForFunction(() =>
    [...document.images].every((image) => image.complete && image.naturalWidth > 0),
  );
  await page.evaluate(async () => {
    await Promise.all([...document.images].map((image) => image.decode().catch(() => undefined)));
    await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
  });
}

const isBlock = (story: IndexEntry) => story.tags?.includes('block') ?? false;

/**
 * What each brand is captured for. Fjord and ember are deliberately far apart, so they cover
 * everything. Saasy (the theme editor app's brand) covers components in both modes. Wireframe
 * exists to try out block layouts, so it covers blocks in light mode. Every story still runs in
 * every brand and mode in the a11y matrix.
 */
const storiesFor = (brand: string, mode: string): IndexEntry[] => {
  switch (brand) {
    case 'saasy':
      return stories.filter((story) => !isBlock(story));
    case 'wireframe':
      return mode === 'light' ? stories.filter(isBlock) : [];
    default:
      return stories;
  }
};

for (const { brand, mode } of THEME_MATRIX) {
  test.describe(`${brand}-${mode}`, () => {
    for (const story of storiesFor(brand, mode)) {
      test(story.id, async ({ page }) => {
        if (!isBlock(story)) {
          await openStory(page, story.id, brand, mode);
          await expect(page).toHaveScreenshot(`${story.id}--${brand}-${mode}.png`);
          return;
        }
        // Two page loads and two tall screenshots: give block tests three times the timeout.
        test.slow();
        // Blocks are page sections: capture the whole block on a desktop and on a phone, so
        // both layouts are covered. Each loads at its own width, as a real page would, so
        // responsive pictures pick the source for that width. The viewport then grows to the
        // page's height instead of using `fullPage`, whose capture can briefly change the width
        // media queries see, and with it the picture source.
        for (const [name, viewport] of Object.entries(BLOCK_VIEWPORTS)) {
          await page.setViewportSize(viewport);
          await openStory(page, story.id, brand, mode);
          const height = await page.evaluate(() => document.documentElement.scrollHeight);
          await page.setViewportSize({
            width: viewport.width,
            height: Math.max(height, viewport.height),
          });
          await imagesReady(page);
          await expect(page).toHaveScreenshot(`${story.id}--${brand}-${mode}--${name}.png`);
        }
      });
    }
  });
}
