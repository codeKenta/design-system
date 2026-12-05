import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Plus, X } from 'lucide-react';
import { createRef } from 'react';
import { Button } from './Button';
import { Checkbox } from './Checkbox';
import { IconButton } from './IconButton';
import { Input } from './Input';
import { Label } from './Label';
import { Radio } from './Radio';
import { Switch } from './Switch';
import { Textarea } from './Textarea';

describe('Button', () => {
  it('is a type="button" that responds to click, Enter and Space', async () => {
    const onClick = vi.fn();
    render(
      <Button onClick={onClick} iconStart={Plus}>
        Add item
      </Button>,
    );
    const button = screen.getByRole('button', { name: 'Add item' });
    expect(button.getAttribute('type')).toBe('button');
    await userEvent.click(button);
    await userEvent.keyboard('{Enter}');
    await userEvent.keyboard(' ');
    expect(onClick).toHaveBeenCalledTimes(3);
  });

  it('stays focusable but ignores clicks while loading, and announces the loading label', async () => {
    const onClick = vi.fn();
    render(
      <Button loading loadingLabel="Saving" onClick={onClick}>
        Save
      </Button>,
    );
    const button = screen.getByRole('button');
    expect(button.getAttribute('aria-disabled')).toBe('true');
    expect(button.getAttribute('aria-busy')).toBe('true');
    expect((button as HTMLButtonElement).disabled).toBe(false);
    expect(screen.getByRole('status').textContent).toBe('Saving');
    await userEvent.click(button);
    expect(onClick).not.toHaveBeenCalled();
  });

  it('renders a link with asChild', () => {
    render(
      <Button asChild iconEnd={Plus}>
        <a href="/new">Create</a>
      </Button>,
    );
    const link = screen.getByRole('link', { name: 'Create' });
    expect(link.getAttribute('href')).toBe('/new');
    expect(link.querySelector('svg')).not.toBeNull();
  });
});

describe('IconButton', () => {
  it('is named by its label', () => {
    render(<IconButton icon={X} label="Close dialog" />);
    expect(screen.getByRole('button', { name: 'Close dialog' })).toBeDefined();
  });
});

describe('Label, Input and Textarea', () => {
  it('names the field and marks invalid fields', async () => {
    const onChange = vi.fn();
    render(
      <>
        <Label htmlFor="email" required>
          Email
        </Label>
        <Input id="email" type="email" invalid required onChange={onChange} />
        <Label htmlFor="message">Message</Label>
        <Textarea id="message" />
      </>,
    );
    const input = screen.getByRole('textbox', { name: 'Email' });
    expect(input.getAttribute('aria-invalid')).toBe('true');
    expect(input.hasAttribute('required')).toBe(true);
    await userEvent.type(input, 'a@b.se');
    expect(onChange).toHaveBeenCalledTimes(6);
    expect(screen.getByRole('textbox', { name: 'Message' }).getAttribute('rows')).toBe('4');
  });
});

describe('Checkbox, Radio and Switch', () => {
  it('toggles a checkbox by its label and with Space', async () => {
    const onChange = vi.fn();
    render(<Checkbox label="Accept terms" name="terms" onChange={onChange} />);
    const checkbox = screen.getByRole('checkbox', { name: 'Accept terms' });
    await userEvent.click(screen.getByText('Accept terms'));
    expect(checkbox).toHaveProperty('checked', true);
    checkbox.focus();
    await userEvent.keyboard(' ');
    expect(checkbox).toHaveProperty('checked', false);
    expect(onChange).toHaveBeenCalledTimes(2);
  });

  it('sets the indeterminate property and keeps the forwarded ref', () => {
    const ref = createRef<HTMLInputElement>();
    render(<Checkbox label="Select all" indeterminate ref={ref} />);
    expect(ref.current?.indeterminate).toBe(true);
  });

  it('groups radios by name', async () => {
    render(
      <>
        <Radio label="Standard" name="delivery" value="standard" defaultChecked />
        <Radio label="Express" name="delivery" value="express" />
      </>,
    );
    await userEvent.click(screen.getByText('Express'));
    expect(screen.getByRole('radio', { name: 'Express' })).toHaveProperty('checked', true);
    expect(screen.getByRole('radio', { name: 'Standard' })).toHaveProperty('checked', false);
  });

  it('exposes a switch role', async () => {
    render(<Switch label="Notifications" />);
    const toggle = screen.getByRole('switch', { name: 'Notifications' });
    await userEvent.click(toggle);
    expect(toggle).toHaveProperty('checked', true);
  });
});
