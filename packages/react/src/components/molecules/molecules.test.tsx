import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Input } from '../atoms/Input';
import { Textarea } from '../atoms/Textarea';
import { FormField } from './FormField';
import { RadioGroup } from './RadioGroup';
import { Select } from './Select';

/** Text of the elements `aria-describedby` points at, in order. */
const description = (el: HTMLElement) =>
  (el.getAttribute('aria-describedby') ?? '')
    .split(' ')
    .filter(Boolean)
    .map((id) => document.getElementById(id)?.textContent ?? '')
    .join(' ');

const OPTIONS = [
  { value: 'se', label: 'Sweden' },
  { value: 'no', label: 'Norway' },
  { value: 'fi', label: 'Finland', disabled: true },
];

describe('FormField', () => {
  it('names the control and describes it with the hint', () => {
    render(
      <FormField label="Email" hint="We never share it">
        <Input type="email" />
      </FormField>,
    );
    const input = screen.getByRole('textbox', { name: 'Email' });
    expect(description(input)).toBe('We never share it');
    expect(input.hasAttribute('aria-invalid')).toBe(false);
  });

  it('marks the control invalid and reads the error before the hint', () => {
    render(
      <FormField label="Email" hint="name@example.com" error="Enter a full email address">
        <Input type="email" />
      </FormField>,
    );
    const input = screen.getByRole('textbox', { name: 'Email' });
    expect(input.getAttribute('aria-invalid')).toBe('true');
    expect(description(input)).toBe('Enter a full email address name@example.com');
  });

  it('passes required and disabled to the control and keeps its own id and description', () => {
    render(
      <>
        <p id="extra">Extra</p>
        <FormField label="Message" hint="Hint" required disabled>
          <Textarea id="msg" aria-describedby="extra" />
        </FormField>
      </>,
    );
    const textarea = screen.getByRole('textbox', { name: 'Message' });
    expect(textarea.getAttribute('id')).toBe('msg');
    expect((textarea as HTMLInputElement).required).toBe(true);
    expect((textarea as HTMLInputElement).disabled).toBe(true);
    expect(description(textarea)).toBe('Hint Extra');
  });

  it('focuses the control when the label is clicked', async () => {
    render(
      <FormField label="Country">
        <Select options={OPTIONS} />
      </FormField>,
    );
    await userEvent.click(screen.getByText('Country'));
    expect(document.activeElement).toBe(screen.getByRole('combobox', { name: 'Country' }));
  });
});

describe('Select', () => {
  it('shows the placeholder first, which cannot be chosen again', async () => {
    const onChange = vi.fn();
    render(
      <Select aria-label="Country" options={OPTIONS} placeholder="Choose" onChange={onChange} />,
    );
    const select = screen.getByRole<HTMLSelectElement>('combobox', { name: 'Country' });
    expect(select.value).toBe('');
    expect(screen.getByRole<HTMLOptionElement>('option', { name: 'Choose' }).disabled).toBe(true);
    expect(screen.getByRole<HTMLOptionElement>('option', { name: 'Finland' }).disabled).toBe(true);
    await userEvent.selectOptions(select, 'no');
    expect(select.value).toBe('no');
    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it('starts on defaultValue', () => {
    render(
      <Select aria-label="Country" options={OPTIONS} placeholder="Choose" defaultValue="se" />,
    );
    expect(screen.getByRole<HTMLSelectElement>('combobox').value).toBe('se');
  });
});

describe('RadioGroup', () => {
  it('is a named, described radio group whose radios share a name', () => {
    render(
      <RadioGroup
        legend="Delivery"
        name="delivery"
        options={OPTIONS}
        hint="Choose one"
        error="Choose a delivery option"
        required
      />,
    );
    const group = screen.getByRole('radiogroup', { name: 'Delivery' });
    expect(description(group)).toBe('Choose a delivery option Choose one');
    expect(group.getAttribute('aria-invalid')).toBe('true');
    expect(group.getAttribute('aria-required')).toBe('true');
    const radios = screen.getAllByRole<HTMLInputElement>('radio');
    expect(radios).toHaveLength(3);
    for (const radio of radios) {
      expect(radio.getAttribute('name')).toBe('delivery');
      expect(radio.required).toBe(true);
    }
    expect(screen.getByRole<HTMLInputElement>('radio', { name: 'Finland' }).disabled).toBe(true);
  });

  it('reports the chosen value, controlled or not', async () => {
    const onValueChange = vi.fn();
    const { rerender } = render(
      <RadioGroup
        legend="Delivery"
        name="d"
        options={OPTIONS}
        defaultValue="se"
        onValueChange={onValueChange}
      />,
    );
    expect(screen.getByRole<HTMLInputElement>('radio', { name: 'Sweden' }).checked).toBe(true);
    await userEvent.click(screen.getByText('Norway'));
    expect(onValueChange).toHaveBeenLastCalledWith('no', expect.anything());

    rerender(
      <RadioGroup
        legend="Delivery"
        name="d"
        options={OPTIONS}
        value="se"
        onValueChange={onValueChange}
      />,
    );
    expect(screen.getByRole<HTMLInputElement>('radio', { name: 'Sweden' }).checked).toBe(true);
  });

  it('disables every option', () => {
    render(<RadioGroup legend="Delivery" name="d" options={OPTIONS} disabled />);
    for (const radio of screen.getAllByRole('radio'))
      expect((radio as HTMLInputElement).disabled).toBe(true);
  });
});
