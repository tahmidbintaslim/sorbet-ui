import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { FileUpload } from './FileUpload';

const file = (name: string, type = '', size = 10) =>
  new File(['x'.repeat(size)], name, { type, lastModified: 1 });
const input = () => document.querySelector('input[type="file"]') as HTMLInputElement;
const pick = (...files: File[]) => fireEvent.change(input(), { target: { files } });
const drop = (...files: File[]) =>
  fireEvent.drop(input().closest('label') as HTMLElement, { dataTransfer: { files } });

describe('FileUpload', () => {
  it('names the field from its label and prompt', () => {
    render(<FileUpload label="Receipts" helperText="PDF up to 5 MB" />);
    expect(input()).toHaveAccessibleName('Receipts Drop a file here or browse');
    expect(input()).toHaveAccessibleDescription(/PDF up to 5 MB/);
  });

  it('adds, skips duplicates and removes', () => {
    const onChange = vi.fn();
    render(<FileUpload multiple onChange={onChange} />);
    const a = file('a.pdf', 'application/pdf', 1500);
    pick(a);
    pick(a, file('b.pdf', 'application/pdf'));
    expect(screen.getAllByRole('listitem')).toHaveLength(2);
    expect(screen.getByText('1.5 kB')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Remove a.pdf' }));
    expect(screen.getAllByRole('listitem')).toHaveLength(1);
    expect(onChange.mock.lastCall?.[0].map((f: File) => f.name)).toEqual(['b.pdf']);
  });

  it('checks dropped files against accept, maxSize and maxFiles', () => {
    const onReject = vi.fn();
    render(
      <FileUpload multiple accept="image/*,.PDF" maxSize={100} maxFiles={2} onReject={onReject} />
    );
    drop(
      file('a.png', 'image/png'),
      file('b.pdf'),
      file('c.exe', 'application/x-msdownload'),
      file('d.png', 'image/png', 101),
      file('e.png', 'image/png')
    );
    expect(screen.getAllByRole('listitem')).toHaveLength(2);
    expect(onReject.mock.calls[0][0].map((r: { reason: string }) => r.reason)).toEqual([
      'type',
      'size',
      'count',
    ]);
    expect(screen.getByRole('alert')).toHaveTextContent('d.png is larger than 100 B.');
    expect(input()).toBeInvalid();
  });

  it('replaces a single file, but not with a refused one', () => {
    render(<FileUpload accept=".pdf" />);
    pick(file('a.pdf'));
    pick(file('b.txt'));
    expect(screen.getByRole('listitem')).toHaveTextContent('a.pdf');
    pick(file('c.pdf'));
    expect(screen.getByRole('listitem')).toHaveTextContent('c.pdf');
    expect(screen.getByRole('alert')).toBeEmptyDOMElement();
  });

  it('ignores drops when disabled', () => {
    const onChange = vi.fn();
    render(<FileUpload disabled onChange={onChange} />);
    drop(file('a.pdf'));
    expect(onChange).not.toHaveBeenCalled();
  });
});
