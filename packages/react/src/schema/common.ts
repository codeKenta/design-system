import { z } from 'zod';
import { TEXT_TONES } from '../tokens';

export const TEXT_ALIGN = ['start', 'center', 'end'] as const;

export const textToneSchema = z
  .enum(TEXT_TONES)
  .describe(
    'Text colour. `inherit` keeps the surrounding colour (safe on any surface); the others are contrast-checked on standard surfaces.',
  );
