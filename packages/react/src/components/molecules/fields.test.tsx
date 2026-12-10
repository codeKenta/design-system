import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { Slider } from '../atoms/Slider';
import { ColorField, normalizeHex } from './ColorField';
import { Combobox, filterOptions } from './Combobox';
import { comboboxMock } from './Combobox/Combobox.mock';
import { FormField } from './FormField';

// jsdom gaps: the list popup is positioned by floating-ui (ResizeObserver), and the active option
// is scrolled into view.
beforeAll(() => {
  if (!('scrollIntoView' in Element.prototype))
    Object.assign(Element.prototype, { scrollIntoView: () => undefined });
  if (!('ResizeObserver' in globalThis))
    Object.assign(globalThis, {
      ResizeObserver: class {
        observe() {}
        unobserve() {}
        disconnect() {}
      },
    });
});

const STEPS = ['0', '2px', '4px', '8px', 'full'];

describe('Slider', () => {
  it('is a labelled range that snaps to steps and reads out its value text', () => {
    const onValueChange = vi.fn();
    render(
      <FormField label="Radius" hint="Corner rounding">
        <Slider
          min={0}
          max={STEPS.length - 1}
          defaultValue={1}
          valueText={(i) => STEPS[i] ?? ''}
          onValueChange={onValueChange}
        />
      </FormField>,
    );
    const slider = screen.getByRole('slider', { name: 'Radius' });
    expect(slider.getAttribute('aria-valuetext')).toBe('2px');
    expect(slider.getAttribute('aria-describedby')).toContain('-hint');
    fireEvent.change(slider, { target: { value: '3' } });
    expect(onValueChange).toHaveBeenCalledWith(3);
    expect(slider.getAttribute('aria-valuetext')).toBe('8px');
    // The visible value is hidden from screen readers, which read aria-valuetext.
    expect(screen.getByText('8px').getAttribute('aria-hidden')).toBe('true');
  });

  it('follows a controlled value and clamps it into range', () => {
    const { rerender } = render(<Slider aria-label="Gap" min={0} max={10} value={4} />);
    const slider = screen.getByRole<HTMLInputElement>('slider');
    expect(slider.value).toBe('4');
    rerender(<Slider aria-label="Gap" min={0} max={10} value={42} />);
    expect(slider.value).toBe('10');
  });
});

describe('ColorField', () => {
  it('normalises hex text', () => {
    expect(normalizeHex('#ABC')).toBe('#aabbcc');
    expect(normalizeHex('6d4aff')).toBe('#6d4aff');
    expect(normalizeHex(' #6D4AFF ')).toBe('#6d4aff');
    expect(normalizeHex('#6d4af')).toBeNull();
    expect(normalizeHex('red')).toBeNull();
  });

  it('labels the text field, names the swatch, and reports only valid colours', async () => {
    const onValueChange = vi.fn();
    render(
      <FormField label="Primary">
        <ColorField
          pickerLabel="Pick primary colour"
          defaultValue="#6d4aff"
          onValueChange={onValueChange}
        />
      </FormField>,
    );
    const text = screen.getByRole<HTMLInputElement>('textbox', { name: 'Primary' });
    const swatch = screen.getByLabelText<HTMLInputElement>('Pick primary colour');
    expect(swatch.type).toBe('color');
    await userEvent.clear(text);
    await userEvent.type(text, '#12');
    expect(text.getAttribute('aria-invalid')).toBe('true');
    expect(onValueChange).not.toHaveBeenCalled();
    await userEvent.type(text, '3');
    expect(onValueChange).toHaveBeenLastCalledWith('#112233');
    expect(swatch.value).toBe('#112233');
    expect(text.hasAttribute('aria-invalid')).toBe(false);
  });

  it('takes colours from the picker', () => {
    const onValueChange = vi.fn();
    render(
      <ColorField aria-label="Accent" pickerLabel="Pick accent" onValueChange={onValueChange} />,
    );
    fireEvent.change(screen.getByLabelText('Pick accent'), { target: { value: '#ff8800' } });
    expect(onValueChange).toHaveBeenCalledWith('#ff8800');
    expect(screen.getByRole<HTMLInputElement>('textbox').value).toBe('#ff8800');
  });

  it('shows a new controlled value', () => {
    function Controlled() {
      const [value, setValue] = useState('#000000');
      return (
        <>
          <ColorField
            aria-label="Seed"
            pickerLabel="Pick seed"
            value={value}
            onValueChange={setValue}
          />
          <button
            type="button"
            onClick={() => {
              setValue('#ffffff');
            }}
          >
            Reset
          </button>
        </>
      );
    }
    render(<Controlled />);
    fireEvent.click(screen.getByRole('button', { name: 'Reset' }));
    expect(screen.getByRole<HTMLInputElement>('textbox').value).toBe('#ffffff');
  });
});

describe('Combobox', () => {
  it('filters by every word, ignoring case and accents', () => {
    const labels = (q: string) => filterOptions(comboboxMock.options, q).map((o) => o.label);
    expect(labels('geist mo')).toEqual(['Geist Mono']);
    expect(labels('SERIF')).toEqual(labels('serif'));
    expect(labels('serif')).toContain('Fraunces');
    expect(labels('monospace')).toEqual(['Geist Mono', 'JetBrains Mono']);
    expect(filterOptions([{ value: 'a', label: 'Åland' }], 'aland')).toHaveLength(1);
    expect(labels('')).toHaveLength(comboboxMock.options.length);
  });

  it('follows the combobox pattern: type to filter, arrows to move, Enter to choose', async () => {
    const onValueChange = vi.fn();
    render(
      <FormField label="Heading font">
        <Combobox {...comboboxMock} name="font" onValueChange={onValueChange} />
      </FormField>,
    );
    const input = screen.getByRole('combobox', { name: 'Heading font' });
    expect(input.getAttribute('aria-expanded')).toBe('false');
    await userEvent.type(input, 'mono');
    expect(input.getAttribute('aria-expanded')).toBe('true');
    const listbox = screen.getByRole('listbox');
    expect(input.getAttribute('aria-controls')).toBe(listbox.id);
    const options = screen.getAllByRole('option');
    expect(options.map((o) => o.textContent)).toEqual([
      'Geist MonoMonospace',
      'JetBrains MonoMonospace',
    ]);
    expect(input.getAttribute('aria-activedescendant')).toBe(options[0]?.id);
    await userEvent.keyboard('{ArrowDown}');
    expect(input.getAttribute('aria-activedescendant')).toBe(options[1]?.id);
    await userEvent.keyboard('{Enter}');
    expect(onValueChange).toHaveBeenCalledWith('jetbrains-mono');
    expect((input as HTMLInputElement).value).toBe('JetBrains Mono');
    expect(input.getAttribute('aria-expanded')).toBe('false');
    expect(
      document.querySelector<HTMLInputElement>('input[type="hidden"][name="font"]')?.value,
    ).toBe('jetbrains-mono');
  });

  it('skips disabled options, shows the empty message and closes with Escape', async () => {
    render(<Combobox {...comboboxMock} aria-label="Font" defaultValue="inter" />);
    const input = screen.getByRole<HTMLInputElement>('combobox');
    expect(input.value).toBe('Inter');
    await userEvent.click(input);
    // Opens on the chosen option, which is marked selected.
    const selected = screen.getByRole('option', { selected: true });
    expect(selected.textContent).toContain('Inter');
    expect(input.getAttribute('aria-activedescendant')).toBe(selected.id);
    await userEvent.keyboard('{ArrowUp}');
    // Wrapped past the disabled Playfair to Space Grotesk.
    expect(
      document.getElementById(input.getAttribute('aria-activedescendant') ?? '')?.textContent,
    ).toContain('Space Grotesk');
    await userEvent.clear(input);
    await userEvent.type(input, 'zzz');
    expect(screen.getByRole('option').textContent).toBe('No fonts match');
    await userEvent.keyboard('{Escape}');
    expect(input.getAttribute('aria-expanded')).toBe('false');
    expect(input.value).toBe('Inter');
  });

  it('chooses with a click and keeps focus in the field', async () => {
    const onValueChange = vi.fn();
    render(<Combobox {...comboboxMock} aria-label="Font" onValueChange={onValueChange} />);
    const input = screen.getByRole('combobox');
    await userEvent.click(input);
    await userEvent.click(screen.getByRole('option', { name: /Fraunces/ }));
    expect(onValueChange).toHaveBeenCalledWith('fraunces');
    expect(input).toBe(document.activeElement);
  });
});
