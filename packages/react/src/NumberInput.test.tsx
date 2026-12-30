import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { NumberInput, type NumberInputProps } from './NumberInput';

const setup = (props: Partial<NumberInputProps> = {}) => {
  const onChange = vi.fn();
  render(<NumberInput label="Seats" onChange={onChange} {...props} />);
  return { onChange, input: screen.getByRole('spinbutton', { name: 'Seats' }) as HTMLInputElement };
};
const type = (input: HTMLElement, value: string) => fireEvent.change(input, { target: { value } });

describe('NumberInput', () => {
  it('steps with the buttons and stops at the limits', () => {
    const { input, onChange } = setup({ defaultValue: 2, min: 1, max: 3 });
    fireEvent.click(screen.getByRole('button', { name: 'Increase' }));
    expect(input).toHaveValue('3');
    expect(onChange).toHaveBeenLastCalledWith(3);
    expect(screen.getByRole('button', { name: 'Increase' })).toBeDisabled();
    expect(input).toHaveAttribute('aria-valuenow', '3');
    expect(input).toHaveAttribute('aria-valuemax', '3');
  });

  it('steps with the keyboard', () => {
    const { input } = setup({ defaultValue: 5, min: 0, max: 20 });
    fireEvent.keyDown(input, { key: 'ArrowUp' });
    expect(input).toHaveValue('6');
    fireEvent.keyDown(input, { key: 'PageUp' });
    expect(input).toHaveValue('16');
    fireEvent.keyDown(input, { key: 'PageUp' });
    expect(input).toHaveValue('20');
    fireEvent.keyDown(input, { key: 'ArrowDown' });
    expect(input).toHaveValue('19');
  });

  it('adds decimals without rounding noise', () => {
    const { input, onChange } = setup({ defaultValue: 0.1, step: 0.2 });
    fireEvent.keyDown(input, { key: 'ArrowUp' });
    expect(input).toHaveValue('0.3');
    expect(onChange).toHaveBeenLastCalledWith(0.3);
  });

  it('never reports an out-of-range number and corrects it on blur', () => {
    const { input, onChange } = setup({ min: 10, max: 50 });
    type(input, '1');
    expect(onChange).not.toHaveBeenCalled();
    type(input, '12');
    expect(onChange).toHaveBeenLastCalledWith(12);
    type(input, '120');
    expect(input).toHaveValue('120');
    fireEvent.blur(input);
    expect(input).toHaveValue('50');
    expect(onChange).toHaveBeenLastCalledWith(50);
    expect(onChange).toHaveBeenCalledTimes(2);
  });

  it('accepts a decimal comma, refuses letters and clears to null', () => {
    const { input, onChange } = setup({ precision: 2 });
    type(input, '1,5');
    expect(onChange).toHaveBeenLastCalledWith(1.5);
    type(input, '1,5x');
    fireEvent.blur(input);
    expect(input).toHaveValue('1.50');
    type(input, '');
    expect(onChange).toHaveBeenLastCalledWith(null);
  });

  it('keeps the parent in charge when controlled', () => {
    const { input, onChange } = setup({ value: 4 });
    fireEvent.click(screen.getByRole('button', { name: 'Increase' }));
    expect(onChange).toHaveBeenCalledWith(5);
    expect(input).toHaveValue('4');
  });

  it('does not step when disabled', () => {
    const { input, onChange } = setup({ defaultValue: 1, disabled: true });
    fireEvent.keyDown(input, { key: 'ArrowUp' });
    expect(screen.getByRole('button', { name: 'Increase' })).toBeDisabled();
    expect(onChange).not.toHaveBeenCalled();
  });
});
