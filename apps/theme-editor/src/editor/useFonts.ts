'use client';

import { useEffect, useState } from 'react';
import { FontIndex, fontFile, type FontInfo } from '../fonts/fonts';

/** The font list is fetched once per page and shared by every font field and the preview. */
let request: Promise<FontIndex> | undefined;

function loadFonts(): Promise<FontIndex> {
  request ??= fetch('/api/fonts')
    .then((response) => {
      if (!response.ok) throw new Error(`GET /api/fonts answered ${String(response.status)}`);
      return response.json() as Promise<{ fonts: FontInfo[] }>;
    })
    .then(({ fonts }) => new FontIndex(fonts))
    .catch((error: unknown) => {
      request = undefined; // let the next field try again
      throw error;
    });
  return request;
}

/** The Fontsource font list, or `undefined` while it loads (or when it could not be loaded). */
export function useFonts(): FontIndex | undefined {
  const [index, setIndex] = useState<FontIndex>();
  useEffect(() => {
    let live = true;
    loadFonts().then(
      (loaded) => {
        if (live) setIndex(loaded);
      },
      (error: unknown) => {
        console.error(error);
      },
    );
    return () => {
      live = false;
    };
  }, []);
  return index;
}

const loaded = new Set<string>();

/** Loads one regular-weight file of a font from the CDN, once, to draw its name in it. */
export function loadSample(font: FontInfo): void {
  if (loaded.has(font.id) || typeof FontFace === 'undefined') return;
  loaded.add(font.id);
  const { url, weight } = fontFile(font);
  const face = new FontFace(font.family, `url("${url}") format("woff2")`, { weight });
  document.fonts.add(face);
  face.load().catch(() => {
    loaded.delete(font.id);
  });
}
