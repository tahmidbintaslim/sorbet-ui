import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { CommandPalette, type CommandItem } from './CommandPalette';

beforeAll(() => {
  Element.prototype.scrollIntoView = vi.fn();
});

const run = vi.fn();
const items: CommandItem[] = [
  { id: 'new', label: 'New invoice', group: 'Actions', shortcut: ['N'], onSelect: run },
  { id: 'export', label: 'Export', group: 'Actions', disabled: true },
  { id: 'theme', label: 'Change theme', group: 'Settings', keywords: 'dark light' },
];
const box = () => screen.getByRole('combobox', { name: 'Commands' });
const activeText = () =>
  document.getElementById(box().getAttribute('aria-activedescendant') ?? '')?.textContent;

describe('CommandPalette', () => {
  it('groups commands and moves past disabled ones', () => {
    render(<CommandPalette open items={items} />);
    expect(screen.getByRole('group', { name: 'Settings' })).toBeInTheDocument();
    expect(activeText()).toContain('New invoice');
    fireEvent.keyDown(box(), { key: 'ArrowDown' });
    expect(activeText()).toBe('Change theme');
    fireEvent.keyDown(box(), { key: 'ArrowDown' });
    expect(activeText()).toContain('New invoice');
  });

  it('finds commands by keyword and reports no results', () => {
    render(<CommandPalette open items={items} />);
    fireEvent.change(box(), { target: { value: 'settings DARK' } });
    expect(screen.getAllByRole('option')).toHaveLength(1);
    expect(activeText()).toBe('Change theme');
    fireEvent.change(box(), { target: { value: 'zzz' } });
    expect(screen.queryByRole('option')).toBeNull();
    expect(screen.getByRole('status')).toHaveTextContent('No results');
    expect(box()).not.toHaveAttribute('aria-activedescendant');
  });

  it('runs the active command on Enter and asks to close', () => {
    const onOpenChange = vi.fn();
    const onSelect = vi.fn();
    render(<CommandPalette open items={items} onOpenChange={onOpenChange} onSelect={onSelect} />);
    fireEvent.click(screen.getByRole('option', { name: 'Export' }));
    expect(onSelect).not.toHaveBeenCalled();
    fireEvent.keyDown(box(), { key: 'Enter' });
    expect(run).toHaveBeenCalledTimes(1);
    expect(onSelect).toHaveBeenCalledWith(items[0]);
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it('toggles itself with the hotkey', async () => {
    render(<CommandPalette items={items} hotkey="k" />);
    expect(screen.queryByRole('combobox')).toBeNull();
    fireEvent.keyDown(window, { key: 'k' });
    expect(screen.queryByRole('combobox')).toBeNull();
    fireEvent.keyDown(window, { key: 'k', metaKey: true });
    expect(box()).toBeInTheDocument();
    fireEvent.keyDown(window, { key: 'K', ctrlKey: true });
    await waitFor(() => expect(screen.queryByRole('combobox')).toBeNull());
  });
});
