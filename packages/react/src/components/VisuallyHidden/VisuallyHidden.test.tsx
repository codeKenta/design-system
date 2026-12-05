import { render, screen } from '@testing-library/react';
import { VisuallyHidden } from './VisuallyHidden';

describe('VisuallyHidden', () => {
  it('keeps its content in the accessibility tree', () => {
    render(
      <button type="button">
        <VisuallyHidden>Close dialog</VisuallyHidden>
      </button>,
    );
    expect(screen.getByRole('button', { name: 'Close dialog' })).toBeDefined();
  });

  it('renders the requested element', () => {
    const { container } = render(<VisuallyHidden as="div">Hidden</VisuallyHidden>);
    expect(container.firstElementChild?.tagName).toBe('DIV');
  });
});
