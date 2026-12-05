import { contrastRatio, CONTRAST_PAIRS, cssVarName, type SemanticColor } from '@ds/tokens';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { cell, mono, page, swatch, table, caption } from '../../foundations/styles';
import { themeTokens } from '../../foundations/useThemeTokens';

const meta = {
  title: 'Foundations/Colors',
  tags: ['!autodocs'],
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        component:
          'Semantic colours for the brand and mode selected in the toolbar. Contrast shows the lowest ratio against each background the colour is paired with, and the WCAG minimum it must meet.',
      },
    },
  },
} satisfies Meta;

export default meta;

const pairsFor = (token: SemanticColor) => CONTRAST_PAIRS.filter((p) => p.foreground === token);

/** Every semantic colour, its value and its contrast against the backgrounds it is used on. */
export const SemanticColors: StoryObj<typeof meta> = {
  render: (_args, context) => {
    const { semantic, brand, mode } = themeTokens(context);
    const colors = Object.entries(semantic.color) as [SemanticColor, string][];
    return (
      <div style={page}>
        <table style={table}>
          <caption style={caption}>
            Semantic colours: {brand}, {mode}
          </caption>
          <thead>
            <tr>
              <th scope="col" style={cell}>
                Token
              </th>
              <th scope="col" style={cell}>
                Swatch
              </th>
              <th scope="col" style={cell}>
                Value
              </th>
              <th scope="col" style={cell}>
                Lowest contrast
              </th>
            </tr>
          </thead>
          <tbody>
            {colors.map(([token, value]) => {
              const checks = pairsFor(token).flatMap((pair) =>
                pair.backgrounds.map((bg) => ({
                  bg,
                  ratio: contrastRatio(value, semantic.color[bg]),
                  minimum: pair.minimum,
                })),
              );
              const worst = checks.sort((a, b) => a.ratio - b.ratio)[0];
              return (
                <tr key={token}>
                  <th scope="row" style={{ ...cell, ...mono, fontWeight: 'normal' }}>
                    {cssVarName(['color', token])}
                  </th>
                  <td style={cell}>
                    <div aria-hidden="true" style={{ ...swatch, background: value }} />
                  </td>
                  <td style={{ ...cell, ...mono }}>{value}</td>
                  <td style={cell}>
                    {worst
                      ? `${worst.ratio.toFixed(2)}:1 on ${worst.bg} (min ${String(worst.minimum)}:1)`
                      : 'Not used for text or controls'}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    );
  },
};
