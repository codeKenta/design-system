import type { SliderProps } from './Slider';

/** Placeholder values. Used by stories, and to preview a generated layout before it has copy. */
export const sliderMock = {
  min: 0,
  max: 100,
  step: 5,
  defaultValue: 40,
} satisfies Partial<SliderProps>;
