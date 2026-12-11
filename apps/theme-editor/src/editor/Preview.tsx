'use client';

import { BlockPage } from '@ds/blocks/render';
import { FormField, Inline, Select, Switch, ThemeRoot } from '@ds/react';
import type { Theme } from '@ds/tokens';
import { useMemo, useState } from 'react';
import { themeFontCss } from '../fonts/fonts';
import { useFonts } from './useFonts';
import { PREVIEW_PAGES, type PreviewPageName } from './previewPages';
import s from './editor.module.css';

const pageOptions = Object.entries(PREVIEW_PAGES).map(([value, { label }]) => ({ value, label }));

/** A mock page of blocks in the edited theme, in light or dark mode. */
export function Preview({ theme }: { theme: Theme }) {
  const [page, setPage] = useState<PreviewPageName>('landing');
  const [dark, setDark] = useState(false);
  const fonts = useFonts();
  // The theme's Fontsource fonts, from the CDN; fonts it names that Fontsource lacks stay as the
  // browser has them.
  const fontCss = useMemo(() => (fonts ? themeFontCss(theme, fonts) : ''), [fonts, theme]);
  return (
    <section className={s.preview} aria-label="Preview">
      <Inline gap="lg" align="end" wrap className={s.previewBar}>
        <FormField label="Preview page">
          <Select
            options={pageOptions}
            value={page}
            onChange={(event) => {
              setPage(event.target.value as PreviewPageName);
            }}
          />
        </FormField>
        <Switch
          label="Dark mode"
          checked={dark}
          onChange={(event) => {
            setDark(event.target.checked);
          }}
        />
      </Inline>
      {/* The frame is outside ThemeRoot, so it keeps the editor's look whatever the theme does. */}
      {fontCss !== '' && <style>{fontCss}</style>}
      <div className={s.previewCanvas}>
        <ThemeRoot theme={theme} mode={dark ? 'dark' : 'light'} className={s.previewTheme}>
          <BlockPage page={PREVIEW_PAGES[page].page} placeholders />
        </ThemeRoot>
      </div>
    </section>
  );
}
