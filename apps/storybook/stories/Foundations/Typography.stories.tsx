import { cssVarName } from '@ds/tokens';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { cell, mono, page, table, caption } from '../../foundations/styles';
import { themeTokens } from '../../foundations/useThemeTokens';

const meta = {
  title: 'Foundations/Typography',
  tags: ['!autodocs'],
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        component:
          'Type roles for the brand selected in the toolbar. Samples are paragraphs styled with each role; heading level and visual style are separate in components (`as` vs `size`).',
      },
    },
  },
} satisfies Meta;

export default meta;

const v = (role: string, property: string) => `var(${cssVarName(['typography', role, property])})`;

/** Every typography role rendered with its tokens. */
export const TypeRoles: StoryObj<typeof meta> = {
  render: (_args, context) => {
    const { semantic, brand } = themeTokens(context);
    return (
      <div style={page}>
        <table style={table}>
          <caption style={caption}>Typography roles: {brand}</caption>
          <thead>
            <tr>
              <th scope="col" style={cell}>
                Role
              </th>
              <th scope="col" style={cell}>
                Sample
              </th>
              <th scope="col" style={cell}>
                Size / line height / weight / tracking
              </th>
            </tr>
          </thead>
          <tbody>
            {Object.entries(semantic.typography).map(([role, t]) => (
              <tr key={role}>
                <th scope="row" style={{ ...cell, ...mono, fontWeight: 'normal' }}>
                  {role}
                </th>
                <td style={cell}>
                  <p
                    style={{
                      margin: 0,
                      fontFamily: v(role, 'family'),
                      fontSize: v(role, 'size'),
                      fontWeight: v(role, 'weight'),
                      lineHeight: v(role, 'lineHeight'),
                      letterSpacing: v(role, 'letterSpacing'),
                    }}
                  >
                    Calm water, warm light
                  </p>
                </td>
                <td style={{ ...cell, ...mono }}>
                  {t.size} / {t.lineHeight} / {t.weight} / {t.letterSpacing}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  },
};
