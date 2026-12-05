import { wcagLuminance } from 'culori';
import { generatePalette, SCALE_STEPS } from './palette.ts';

describe('generatePalette', () => {
  it('keeps the seed colour exactly, at the step nearest its lightness', () => {
    const { steps, seedStep } = generatePalette('#1F5FBF');
    expect(steps[seedStep]).toBe('#1f5fbf');
    expect(seedStep).toBe(600);
  });

  it.each(['#1f5fbf', '#e3a008', '#64748b', '#00ff00', '#ffffff', '#000000', '#abc'])(
    'produces 11 hex steps that get darker step by step (%s)',
    (seed) => {
      const { steps } = generatePalette(seed);
      const luminance = SCALE_STEPS.map((step) => wcagLuminance(steps[step]));
      expect(Object.values(steps).every((hex) => /^#[0-9a-f]{6}$/.test(hex))).toBe(true);
      for (let i = 1; i < luminance.length; i++) {
        expect(luminance[i]).toBeLessThanOrEqual(luminance[i - 1] ?? Infinity);
      }
    },
  );

  it('rejects anything but hex seeds', () => {
    expect(() => generatePalette('red')).toThrow();
    expect(() => generatePalette('oklch(0.5 0.1 200)')).toThrow();
  });
});
