import { ThemeRoot, type ThemeRootProps } from '@ds/react';
import { BRANDS, fjord, MODES, resolveTheme } from '@ds/tokens';
import type { Meta, StoryObj } from '@storybook/react-vite';

const sample = (
  <div
    style={{
      padding: 'var(--ds-card-padding)',
      borderRadius: 'var(--ds-card-radius)',
      border: 'var(--ds-card-border-width) solid var(--ds-color-border)',
      boxShadow: 'var(--ds-card-shadow)',
      background: 'var(--ds-color-surface-raised)',
      display: 'grid',
      gap: 'var(--ds-space-sm)',
      maxInlineSize: '28rem',
    }}
  >
    <p
      style={{
        margin: 0,
        fontFamily: 'var(--ds-typography-heading3-family)',
        fontSize: 'var(--ds-typography-heading3-size)',
        fontWeight: 'var(--ds-typography-heading3-weight)',
        lineHeight: 'var(--ds-typography-heading3-line-height)',
      }}
    >
      Themed region
    </p>
    <p style={{ margin: 0, color: 'var(--ds-color-text-muted)' }}>
      Everything inside takes this brand and mode, including dialogs and menus rendered in a portal.
    </p>
    <p style={{ margin: 0, color: 'var(--ds-color-primary-text)' }}>Primary text colour</p>
  </div>
);

const meta = {
  title: 'Components/Primitives/ThemeRoot',
  component: ThemeRoot,
  parameters: {
    docs: {
      description: {
        component:
          'Applies a brand and mode to a region and to its portalled content. For a whole page, set `data-ds-brand` and `data-ds-mode` on `<html>` and load `@ds/theme/themes.css`; use ThemeRoot for themed regions and for runtime themes.',
      },
    },
  },
  args: {
    brand: 'ember',
    mode: 'dark',
    children: sample,
    style: { padding: 'var(--ds-space-lg)' },
  },
  argTypes: {
    brand: {
      control: 'select',
      options: [...BRANDS],
      description: 'Brand theme for this region. Ignored when `theme` is given.',
      table: { type: { summary: 'Brand' }, defaultValue: { summary: 'fjord' } },
    },
    mode: {
      control: 'radio',
      options: [...MODES],
      description: 'Colour mode for this region.',
      table: { type: { summary: "'light' | 'dark'" }, defaultValue: { summary: 'light' } },
    },
    theme: {
      control: false,
      description:
        'A theme object to apply at runtime, e.g. generated from a brand input. Validated (allowed values, WCAG contrast); throws if invalid.',
      table: { type: { summary: 'Theme' } },
    },
    children: {
      control: false,
      description: 'Content rendered in the theme.',
      table: { type: { summary: 'ReactNode' } },
    },
  },
  render: (args: ThemeRootProps) => <ThemeRoot {...args} />,
} satisfies Meta<typeof ThemeRoot>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Public story: a region in a different brand and mode from the page (toolbar). */
export const Default: Story = {};

/**
 * Runtime theme: a theme resolved in the browser from a brand input with a violet primary seed,
 * the path a generated theme takes. Covers runtime injection and its contrast guarantee.
 */
export const RuntimeTheme: Story = {
  args: {
    theme: resolveTheme({
      ...fjord,
      name: 'violet-preview',
      seeds: { ...fjord.seeds, primary: '#7c3aed', accent: '#db2777' },
    }).theme,
    mode: 'light',
  },
};
