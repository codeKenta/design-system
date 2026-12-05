import { getTheme, resolveTheme, fjord } from '@ds/tokens';
import { render, screen, waitFor } from '@testing-library/react';
import { usePortalContainer } from '../../../internal/PortalContainer';
import { ThemeRoot } from './ThemeRoot';

function PortalProbe() {
  const container = usePortalContainer();
  return <span data-testid="probe">{container?.getAttribute('data-ds-brand') ?? 'body'}</span>;
}

describe('ThemeRoot', () => {
  it('sets the brand and mode attributes', () => {
    render(
      <ThemeRoot brand="ember" mode="dark" data-testid="root">
        content
      </ThemeRoot>,
    );
    const root = screen.getByTestId('root');
    expect(root.getAttribute('data-ds-brand')).toBe('ember');
    expect(root.getAttribute('data-ds-mode')).toBe('dark');
  });

  it('gives portalled content the theme root as container', async () => {
    render(
      <ThemeRoot brand="ember">
        <PortalProbe />
      </ThemeRoot>,
    );
    await waitFor(() => {
      expect(screen.getByTestId('probe').textContent).toBe('ember');
    });
  });

  it('applies a runtime theme: validated, named after the theme, stylesheet in the head', async () => {
    const { theme } = resolveTheme({
      ...fjord,
      name: 'preview',
      seeds: { ...fjord.seeds, primary: '#7c3aed' },
    });
    render(
      <ThemeRoot theme={theme} data-testid="root">
        content
      </ThemeRoot>,
    );
    expect(screen.getByTestId('root').getAttribute('data-ds-brand')).toBe('preview');
    await waitFor(() => {
      expect(document.head.innerHTML).toContain('[data-ds-brand="preview"][data-ds-mode="light"]');
    });
  });

  it('refuses an invalid runtime theme', () => {
    const broken = structuredClone(getTheme('fjord'));
    broken.light.semantic.color.text = '#ffffff';
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    expect(() => render(<ThemeRoot theme={broken}>content</ThemeRoot>)).toThrow(
      /Theme "fjord" is invalid/,
    );
  });
});
