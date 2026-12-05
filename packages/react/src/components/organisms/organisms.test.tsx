import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Button } from '../atoms/Button';
import { Dialog, DialogClose } from './Dialog';
import { DropdownMenu } from './DropdownMenu';
import { ToastProvider, useToast } from './Toast';

// jsdom gaps: Radix positions menus with floating-ui, which observes element sizes, and the toast
// swipe handler uses pointer capture.
beforeAll(() => {
  if (!('hasPointerCapture' in Element.prototype))
    Object.assign(Element.prototype, {
      hasPointerCapture: () => false,
      releasePointerCapture: () => undefined,
    });
  if (!('ResizeObserver' in globalThis))
    Object.assign(globalThis, {
      ResizeObserver: class {
        observe() {}
        unobserve() {}
        disconnect() {}
      },
    });
});

describe('Dialog', () => {
  function Example({ description }: { description?: string }) {
    return (
      <Dialog
        title="Delete project?"
        headingAs="h3"
        closeLabel="Close"
        {...(description !== undefined && { description })}
        trigger={<Button>Delete</Button>}
        footer={
          <>
            <DialogClose>
              <Button variant="outline" tone="neutral">
                Cancel
              </Button>
            </DialogClose>
            <Button tone="danger">Delete project</Button>
          </>
        }
      >
        It cannot be undone.
      </Dialog>
    );
  }

  it('is named by its title, described, and starts focus in the content', async () => {
    render(<Example description="All files are removed." />);
    await userEvent.click(screen.getByRole('button', { name: 'Delete' }));
    const dialog = screen.getByRole('dialog', { name: 'Delete project?' });
    expect(screen.getByRole('heading', { level: 3, name: 'Delete project?' })).toBeTruthy();
    expect(dialog.getAttribute('aria-describedby')).toBe(
      screen.getByText('All files are removed.').id,
    );
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Cancel' }));
  });

  it('has no description reference without a description', async () => {
    render(<Example />);
    await userEvent.click(screen.getByRole('button', { name: 'Delete' }));
    expect(screen.getByRole('dialog').hasAttribute('aria-describedby')).toBe(false);
  });

  it('closes with DialogClose and Escape, returning focus to the trigger', async () => {
    render(<Example />);
    const trigger = screen.getByRole('button', { name: 'Delete' });
    await userEvent.click(trigger);
    await userEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(document.activeElement).toBe(trigger);
    await userEvent.click(trigger);
    await userEvent.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(document.activeElement).toBe(trigger);
  });
});

describe('DropdownMenu', () => {
  const items = [
    { value: 'rename', label: 'Rename' },
    { value: 'archive', label: 'Archive', disabled: true },
    { value: 'docs', label: 'Docs', href: '/docs' },
    { type: 'separator' as const },
    { value: 'delete', label: 'Delete', tone: 'danger' as const },
  ];

  it('opens from the keyboard, skips disabled items and reports the chosen value', async () => {
    const onSelect = vi.fn();
    render(
      <DropdownMenu items={items} onSelect={onSelect}>
        <Button>Actions</Button>
      </DropdownMenu>,
    );
    const trigger = screen.getByRole('button', { name: 'Actions' });
    trigger.focus();
    await userEvent.keyboard('{Enter}');
    const menu = screen.getByRole('menu');
    expect(menu.getAttribute('aria-labelledby')).toBe(trigger.id);
    expect(screen.getAllByRole('menuitem')).toHaveLength(4);
    expect(screen.getByRole('separator')).toBeTruthy();
    expect(screen.getByRole('menuitem', { name: 'Docs' }).getAttribute('href')).toBe('/docs');
    await waitFor(() => {
      expect(document.activeElement).toBe(screen.getByRole('menuitem', { name: 'Rename' }));
    });
    await userEvent.keyboard('{ArrowDown}');
    expect(document.activeElement).toBe(screen.getByRole('menuitem', { name: 'Docs' }));
    await userEvent.keyboard('{End}{Enter}');
    expect(onSelect).toHaveBeenCalledWith('delete');
    expect(screen.queryByRole('menu')).toBeNull();
    await waitFor(() => {
      expect(document.activeElement).toBe(trigger);
    });
  });
});

describe('Toast', () => {
  function Example() {
    const { toast } = useToast();
    return (
      <Button
        onClick={() =>
          toast({
            title: 'File deleted',
            tone: 'success',
            actionLabel: 'Undo',
            actionAltText: 'Restore it from the bin',
            onAction: undo,
          })
        }
      >
        Delete
      </Button>
    );
  }
  const undo = vi.fn();

  it('shows toasts from useToast in a named region, with action and close', async () => {
    render(
      <ToastProvider label="Notification" regionLabel="Notifications ({hotkey})" closeLabel="Close">
        <Example />
      </ToastProvider>,
    );
    expect(screen.getByRole('region', { name: 'Notifications (F8)' })).toBeTruthy();
    await userEvent.click(screen.getByRole('button', { name: 'Delete' }));
    expect(screen.getAllByText('File deleted').length).toBeGreaterThan(0);
    await userEvent.click(screen.getByRole('button', { name: 'Undo' }));
    expect(undo).toHaveBeenCalledTimes(1);
    await waitFor(() => {
      expect(screen.queryByRole('button', { name: 'Undo' })).toBeNull();
    });

    await userEvent.click(screen.getByRole('button', { name: 'Delete' }));
    await userEvent.click(screen.getByRole('button', { name: 'Close' }));
    await waitFor(() => {
      expect(screen.queryByRole('button', { name: 'Close' })).toBeNull();
    });
  });

  it('throws outside a ToastProvider', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(() => render(<Example />)).toThrow('useToast must be used inside a ToastProvider.');
  });
});
