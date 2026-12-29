import Add from '@mui/icons-material/Add';
import Remove from '@mui/icons-material/Remove';
import { ButtonBase } from '@mui/material';
import * as React from 'react';
import { fieldSizes } from './internal/fieldStyles';
import { TextField, type TextFieldProps } from './TextField';

export interface NumberInputProps extends Omit<
  TextFieldProps,
  'value' | 'defaultValue' | 'onChange' | 'type' | 'multiline' | 'select' | 'endIcon'
> {
  /** The number, or null when the field is empty. Makes the field controlled. */
  value?: number | null;
  /** Starting number of an uncontrolled field */
  defaultValue?: number | null;
  /** Called with the new number, always inside min and max, or null when cleared */
  onChange?: (value: number | null) => void;
  /** Smallest allowed number */
  min?: number;
  /** Largest allowed number */
  max?: number;
  /** Amount added by the buttons and arrow keys. Page Up and Page Down add ten steps. */
  step?: number;
  /** Fixed number of decimals, e.g. 2 for prices */
  precision?: number;
  /** Hide the plus and minus buttons. The arrow keys keep working. */
  hideControls?: boolean;
  /** Accessible name of the plus button */
  incrementLabel?: string;
  /** Accessible name of the minus button */
  decrementLabel?: string;
}

const decimals = (n: number) => {
  const [digits, exponent = '0'] = String(n).split('e');
  return Math.max(0, (digits.split('.')[1]?.length ?? 0) - Number(exponent));
};

const parse = (text: string): number | null => {
  const n = Number(text.replace(',', '.'));
  return text.trim() === '' || Number.isNaN(n) ? null : n;
};

export const NumberInput = React.forwardRef<HTMLDivElement, NumberInputProps>(
  (
    {
      value,
      defaultValue = null,
      onChange,
      min = -Infinity,
      max = Infinity,
      step = 1,
      precision,
      hideControls = false,
      incrementLabel = 'Increase',
      decrementLabel = 'Decrease',
      variant = 'outlined',
      color = 'primary',
      size = 'md',
      disabled = false,
      loading = false,
      slotProps,
      onBlur,
      onKeyDown,
      ...rest
    },
    ref
  ) => {
    const [inner, setInner] = React.useState<number | null>(defaultValue);
    // Text being typed. It may be incomplete ("-", "1.") or out of range until blur.
    const [draft, setDraft] = React.useState<string | null>(null);
    const current = value !== undefined ? value : inner;

    const clamp = (n: number) => Math.min(max, Math.max(min, n));
    const emit = (next: number | null) => {
      if (next === current) return;
      if (value === undefined) setInner(next);
      onChange?.(next);
    };
    const fix = (n: number) => clamp(precision === undefined ? n : Number(n.toFixed(precision)));

    const commit = () => {
      if (draft === null) return;
      const typed = parse(draft);
      // An unfinished "-" keeps the last number; an empty field clears it.
      if (typed !== null) emit(fix(typed));
      setDraft(null);
    };
    const stepBy = (count: number) => {
      const from = draft === null ? current : (parse(draft) ?? current);
      setDraft(null);
      if (from === null) return emit(clamp(0));
      const places = Math.min(100, Math.max(decimals(step), decimals(from)));
      emit(fix(Number((from + count * step).toFixed(places))));
    };

    const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
      const text = event.target.value;
      if (!/^-?\d*[.,]?\d*$/.test(text)) return;
      setDraft(text);
      const typed = parse(text);
      if (text === '') emit(null);
      else if (typed !== null && typed === fix(typed)) emit(typed);
    };

    const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
      onKeyDown?.(event);
      if (event.defaultPrevented || disabled || readOnly) return;
      const steps = { ArrowUp: 1, ArrowDown: -1, PageUp: 10, PageDown: -10 }[event.key];
      if (steps) {
        event.preventDefault();
        stepBy(steps);
      } else if (event.key === 'Enter') commit();
    };

    const html = slotProps?.htmlInput;
    const htmlInput = typeof html === 'function' ? {} : (html as Record<string, unknown>);
    const readOnly = Boolean(htmlInput?.readOnly);
    const locked = disabled || loading || readOnly;
    const text =
      draft ??
      (current === null
        ? ''
        : precision === undefined
          ? String(current)
          : current.toFixed(precision));

    const control = (label: string, count: number, Icon: typeof Add, off: boolean) => (
      <ButtonBase
        // The arrow keys do the same from the field, so the buttons are not extra tab stops.
        tabIndex={-1}
        aria-label={label}
        disabled={locked || off}
        // Keeps focus (and the phone keyboard state) where it was.
        onMouseDown={(event) => event.preventDefault()}
        onClick={() => stepBy(count)}
        sx={{
          width: `max(24px, calc(${fieldSizes[size].height} - 12px))`,
          height: `max(24px, calc(${fieldSizes[size].height} - 12px))`,
          borderRadius: '8px',
          color: 'inherit',
          transition: 'background-color 120ms ease-out, transform 120ms ease-out',
          '& svg': { fontSize: fieldSizes[size].iconSize },
          '@media (hover: hover)': { '&:hover': { backgroundColor: 'action.hover' } },
          '&:active': { transform: 'scale(0.92)' },
          '&.Mui-disabled': { opacity: 0.4 },
          '@media (prefers-reduced-motion: reduce)': {
            transition: 'none',
            '&:active': { transform: 'none' },
          },
        }}
      >
        <Icon />
      </ButtonBase>
    );

    return (
      <TextField
        ref={ref}
        variant={variant}
        color={color}
        size={size}
        disabled={disabled}
        loading={loading}
        {...rest}
        value={text}
        onChange={handleChange}
        onBlur={(event) => {
          commit();
          onBlur?.(event);
        }}
        onKeyDown={handleKeyDown}
        endIcon={
          !hideControls && (
            <span style={{ display: 'inline-flex', marginRight: -6 }}>
              {control(decrementLabel, -1, Remove, current !== null && current <= min)}
              {control(incrementLabel, 1, Add, current !== null && current >= max)}
            </span>
          )
        }
        slotProps={{
          ...slotProps,
          htmlInput: {
            autoComplete: 'off',
            ...htmlInput,
            role: 'spinbutton',
            // iPhone's decimal keypad has no minus key.
            inputMode: min < 0 ? 'text' : precision === 0 ? 'numeric' : 'decimal',
            'aria-valuenow': current ?? undefined,
            'aria-valuemin': Number.isFinite(min) ? min : undefined,
            'aria-valuemax': Number.isFinite(max) ? max : undefined,
          },
        }}
      />
    );
  }
);
NumberInput.displayName = 'NumberInput';
