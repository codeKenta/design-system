import { cssVarName } from '@ds/tokens';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { caption, cell, mono, page, table } from '../../foundations/styles';
import { themeTokens } from '../../foundations/useThemeTokens';

const meta = {
  title: 'Foundations/Spacing, shape and elevation',
  tags: ['!autodocs'],
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        component:
          'Spacing scale (from the brand density), corner radii (from the brand shape) and elevation (from the brand elevation) for the brand and mode selected in the toolbar.',
      },
    },
  },
} satisfies Meta;

export default meta;

const bar = {
  blockSize: 'var(--ds-space-sm)',
  background: 'var(--ds-color-primary)',
  borderRadius: 'var(--ds-radius-pill)',
};
const tile = {
  inlineSize: 'calc(var(--ds-space-3xl) * 2)',
  blockSize: 'var(--ds-space-3xl)',
  background: 'var(--ds-color-surface-raised)',
  border: 'var(--ds-border-width-default) solid var(--ds-color-border-strong)',
};

/** Spacing, radius and elevation tokens, each shown at its real size. */
export const SpacingShapeElevation: StoryObj<typeof meta> = {
  render: (_args, context) => {
    const { semantic, brand, mode } = themeTokens(context);
    return (
      <div style={page}>
        <table style={table}>
          <caption style={caption}>Spacing: {brand}</caption>
          <tbody>
            {Object.entries(semantic.space).map(([step, value]) => (
              <tr key={step}>
                <th scope="row" style={{ ...cell, ...mono, fontWeight: 'normal' }}>
                  {cssVarName(['space', step])}
                </th>
                <td style={{ ...cell, ...mono }}>{value}</td>
                <td style={{ ...cell, inlineSize: '60%' }}>
                  <div
                    aria-hidden="true"
                    style={{ ...bar, inlineSize: `var(${cssVarName(['space', step])})` }}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <table style={table}>
          <caption style={caption}>Radius: {brand}</caption>
          <tbody>
            {Object.entries(semantic.radius).map(([name, value]) => (
              <tr key={name}>
                <th scope="row" style={{ ...cell, ...mono, fontWeight: 'normal' }}>
                  {cssVarName(['radius', name])}
                </th>
                <td style={{ ...cell, ...mono }}>{value}</td>
                <td style={cell}>
                  <div
                    aria-hidden="true"
                    style={{ ...tile, borderRadius: `var(${cssVarName(['radius', name])})` }}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <table style={table}>
          <caption style={caption}>
            Elevation: {brand}, {mode}
          </caption>
          <tbody>
            {Object.keys(semantic.elevation).map((name) => (
              <tr key={name}>
                <th scope="row" style={{ ...cell, ...mono, fontWeight: 'normal' }}>
                  {cssVarName(['elevation', name])}
                </th>
                <td style={{ ...cell, paddingBlock: 'var(--ds-space-lg)' }}>
                  <div
                    aria-hidden="true"
                    style={{
                      ...tile,
                      borderRadius: 'var(--ds-radius-container)',
                      boxShadow: `var(${cssVarName(['elevation', name])})`,
                    }}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  },
};
