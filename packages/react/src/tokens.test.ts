import { semanticSchema } from '@ds/tokens';
import { ELEVATION_KEYS, RADIUS_KEYS, SPACE_KEYS } from './tokens';

describe('token key lists', () => {
  it('match the token schema exactly', () => {
    expect([...SPACE_KEYS]).toEqual(Object.keys(semanticSchema.space));
    expect([...RADIUS_KEYS]).toEqual(Object.keys(semanticSchema.radius));
    expect([...ELEVATION_KEYS]).toEqual(Object.keys(semanticSchema.elevation));
  });
});
