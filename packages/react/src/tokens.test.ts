import { semanticSchema } from '@ds/tokens';
import { INTENTS } from '@ds/tokens';
import { ELEVATION_KEYS, INTENT_KEYS, RADIUS_KEYS, SPACE_KEYS, TYPOGRAPHY_ROLES } from './tokens';

describe('token key lists', () => {
  it('match the token schema exactly', () => {
    expect([...SPACE_KEYS]).toEqual(Object.keys(semanticSchema.space));
    expect([...RADIUS_KEYS]).toEqual(Object.keys(semanticSchema.radius));
    expect([...ELEVATION_KEYS]).toEqual(Object.keys(semanticSchema.elevation));
    expect([...TYPOGRAPHY_ROLES]).toEqual(Object.keys(semanticSchema.typography));
    expect([...INTENT_KEYS]).toEqual([...INTENTS]);
  });
});
