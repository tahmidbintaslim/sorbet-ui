import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { toast, Toaster } from './Toast';

// In steps, so React can start the exit animation after a toast's time runs out.
const wait = (ms: number) => {
  for (let i = 0; i < 10; i++) act(() => void vi.advanceTimersByTime(ms / 10));
};
const show = (...args: Parameters<typeof toast>) => {
  act(() => void toast(...args));
};

beforeEach(() => {
  vi.useFakeTimers();
});
afterEach(() => {
  act(() => toast.dismiss());
  wait(1000);
  vi.useRealTimers();
});

describe('toast', () => {
  it('shows a message in the notifications region and removes it in time', () => {
    render(<Toaster />);
    show('Saved');
    expect(screen.getByRole('region', { name: 'Notifications' })).toHaveTextContent('Saved');
    wait(4900);
    expect(screen.getByText('Saved')).toBeInTheDocument();
    wait(1000);
    expect(screen.queryByText('Saved')).toBeNull();
  });

  it('interrupts only for errors', () => {
    render(<Toaster />);
    act(() => void toast.success('Fine'));
    expect(screen.queryByRole('alert')).toBeNull();
    act(() => void toast.error('Broken'));
    expect(screen.getByRole('alert')).toHaveTextContent('Broken');
  });

  it('waits while the pointer or focus is on it', () => {
    render(<Toaster />);
    show('Saved');
    const text = screen.getByText('Saved');
    fireEvent.mouseOver(text);
    wait(20000);
    expect(text).toBeInTheDocument();
    fireEvent.mouseOut(text);
    wait(6000);
    expect(screen.queryByText('Saved')).toBeNull();
  });

  it('keeps a toast with an action until it is used', () => {
    const onClick = vi.fn();
    const onClose = vi.fn();
    render(<Toaster />);
    show('Deleted', { action: { label: 'Undo', onClick }, onClose });
    wait(60000);
    fireEvent.click(screen.getByRole('button', { name: 'Undo' }));
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(onClose).toHaveBeenCalledTimes(1);
    wait(1000);
    expect(screen.queryByText('Deleted')).toBeNull();
  });

  it('queues past the limit', () => {
    render(<Toaster limit={1} />);
    show('One');
    show('Two');
    expect(screen.queryByText('Two')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Close' }));
    wait(1000);
    expect(screen.getByText('Two')).toBeInTheDocument();
  });

  it('replaces a toast with the same id', () => {
    render(<Toaster />);
    show('Draft', { id: 'a' });
    show('Published', { id: 'a' });
    expect(screen.queryByText('Draft')).toBeNull();
    expect(screen.getByText('Published')).toBeInTheDocument();
  });

  it('follows a promise', async () => {
    render(<Toaster />);
    let reject: (reason: Error) => void = () => {};
    const work = new Promise<string>((_, no) => (reject = no));
    act(() => {
      toast
        .promise(work, {
          loading: 'Sending',
          success: 'Sent',
          error: (reason) => `Failed: ${(reason as Error).message}`,
        })
        .catch(() => {});
    });
    wait(60000);
    expect(screen.getByText('Sending')).toBeInTheDocument();
    await act(async () => reject(new Error('offline')));
    expect(screen.getByRole('alert')).toHaveTextContent('Failed: offline');
  });

  it('shows each toast once when two Toasters are mounted', () => {
    render(
      <>
        <Toaster />
        <Toaster />
      </>
    );
    show('Saved');
    expect(screen.getAllByText('Saved')).toHaveLength(1);
  });
});
