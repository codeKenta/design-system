import { vars } from '@ds/theme/contract';
import { styleVariants } from '@vanilla-extract/css';
import { TYPOGRAPHY_ROLES, type TypographyRole } from '../tokens';
import { components } from './layers.css';

/** One class per typography role: family, size, weight, line height and tracking from tokens. */
export const typography = styleVariants(
  Object.fromEntries(TYPOGRAPHY_ROLES.map((role) => [role, role])) as Record<
    TypographyRole,
    TypographyRole
  >,
  (role) => {
    const t = vars.typography[role];
    return {
      '@layer': {
        [components]: {
          fontFamily: t.family,
          fontSize: t.size,
          fontWeight: t.weight,
          lineHeight: t.lineHeight,
          letterSpacing: t.letterSpacing,
          margin: 0,
        },
      },
    };
  },
);
