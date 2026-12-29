import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { CodeInput } from './CodeInput';

const field = () => screen.getByLabelText('Code') as HTMLInputElement;

describe('CodeInput', () => {
  it('is one labelled field that phones can fill from a text message', () => {
    const { container } = render(<CodeInput label="Code" />);
    expect(container.querySelectorAll('input')).toHaveLength(1);
    expect(field()).toHaveAttribute('autocomplete', 'one-time-code');
    expect(field()).toHaveAttribute('inputmode', 'numeric');
  });

  it('cleans a pasted code and completes once', () => {
    const onChange = vi.fn();
    const onComplete = vi.fn();
    render(<CodeInput label="Code" onChange={onChange} onComplete={onComplete} />);
    fireEvent.change(field(), { target: { value: '12' } });
    expect(onComplete).not.toHaveBeenCalled();
    fireEvent.change(field(), { target: { value: '123-456 789' } });
    expect(field()).toHaveValue('123456');
    expect(onChange).toHaveBeenLastCalledWith('123456');
    expect(onComplete).toHaveBeenCalledTimes(1);
    expect(onComplete).toHaveBeenCalledWith('123456');
  });

  it('accepts letters only in alphanumeric mode', () => {
    const { rerender } = render(<CodeInput label="Code" length={4} />);
    fireEvent.change(field(), { target: { value: 'a1b2' } });
    expect(field()).toHaveValue('12');
    rerender(<CodeInput key="b" label="Code" length={4} mode="alphanumeric" />);
    fireEvent.change(field(), { target: { value: 'a1b2' } });
    expect(field()).toHaveValue('a1b2');
  });

  it('hides the characters when masked', () => {
    const { container } = render(<CodeInput label="Code" mask defaultValue="1234" />);
    expect(field()).toHaveAttribute('type', 'password');
    expect(container).not.toHaveTextContent('1');
  });

  it('links the error text', () => {
    render(<CodeInput label="Code" error helperText="Wrong code" />);
    expect(field()).toBeInvalid();
    expect(field()).toHaveAccessibleDescription('Wrong code');
    expect(screen.getByRole('alert')).toHaveTextContent('Wrong code');
  });
});
