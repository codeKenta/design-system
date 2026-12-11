import { validatePage, withPlaceholders } from '@ds/blocks/render';
import { PREVIEW_PAGES } from './previewPages';

describe('preview pages', () => {
  it.each(Object.entries(PREVIEW_PAGES))('%s is a valid page', (_, { page }) => {
    const filled = withPlaceholders(page);
    expect(validatePage(filled).issues).toEqual([]);
  });
});
