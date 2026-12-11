'use client';

import { useEffect, useRef } from 'react';
import type { FontInfo } from '../fonts/fonts';
import { loadSample } from './useFonts';

/**
 * A font's name drawn in that font. The file loads only when the name scrolls into view, so a
 * list of two thousand fonts fetches just the few on screen.
 */
export function FontSample({ font }: { font: FontInfo }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const observer = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        loadSample(font);
        observer.disconnect();
      }
    });
    observer.observe(element);
    return () => {
      observer.disconnect();
    };
  }, [font]);
  return (
    <span ref={ref} style={{ fontFamily: `"${font.family}", system-ui, sans-serif` }}>
      {font.family}
    </span>
  );
}
