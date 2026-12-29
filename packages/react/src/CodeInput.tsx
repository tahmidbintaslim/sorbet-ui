import { FormHelperText } from '@mui/material';
import type { SorbetColor, SorbetSize, SorbetVariant } from '@sorbet-ui/core';
import { colorScaleForMode, sizing, textColorsForMode, typography } from '@sorbet-ui/tokens';
import * as React from 'react';
import { fieldSizes } from './internal/fieldStyles';
import { styled } from './internal/styled';
import { REDUCED_MOTION, surfaceStyles } from './internal/surfaceStyles';

export interface CodeInputProps extends Omit<
  React.ComponentPropsWithoutRef<'input'>,
  'value' | 'defaultValue' | 'onChange' | 'size' | 'color' | 'type' | 'maxLength'
> {
  /** Visual style variant */
  variant?: SorbetVariant;
  /** Color of the active cell */
  color?: SorbetColor;
  /** Size of the cells */
  size?: SorbetSize;
  /** Number of characters in the code */
  length?: number;
  /** The code so far. Makes the input controlled. */
  value?: string;
  /** Starting code of an uncontrolled input */
  defaultValue?: string;
  /** Called with the code on every change */
  onChange?: (code: string) => void;
  /** Called once the last cell is filled */
  onComplete?: (code: string) => void;
  /** Which characters are accepted. Others are dropped, also when pasting. */
  mode?: 'numeric' | 'alphanumeric';
  /** Show dots instead of the characters */
  mask?: boolean;
  /** Visible label */
  label?: React.ReactNode;
  /** Hint or error text under the cells */
  helperText?: React.ReactNode;
  /** Mark the code as wrong */
  error?: boolean;
}

interface StyledProps {
  sorbetVariant: SorbetVariant;
  sorbetColor: SorbetColor;
  sorbetSize: SorbetSize;
  $error: boolean;
}

const Root = styled('div', {
  shouldForwardProp: (prop) =>
    !['sorbetVariant', 'sorbetColor', 'sorbetSize', '$error'].includes(prop as string),
})<StyledProps>(({ theme, sorbetVariant, sorbetColor, sorbetSize, $error }) => {
  const isDark = theme.palette.mode === 'dark';
  const scale = colorScaleForMode($error ? 'danger' : sorbetColor, isDark);
  const text = textColorsForMode(isDark);
  const size = fieldSizes[sorbetSize];
  const plain = sorbetVariant === 'plain';
  return {
    display: 'inline-block',
    maxWidth: '100%',
    fontFamily: typography.fontFamily.sans,
    '& label': {
      display: 'block',
      marginBottom: sizing.spacing[2],
      fontSize: typography.fontSize.sm,
      fontWeight: typography.fontWeight.medium,
      color: text.primary,
    },
    '& .SorbetCodeInput-cells': {
      position: 'relative',
      display: 'flex',
      width: 'fit-content',
      maxWidth: '100%',
      gap: sizing.spacing[2],
    },
    // One real input over the cells: paste, SMS autofill, password managers and screen
    // readers all see a single field.
    '& input': {
      position: 'absolute',
      inset: 0,
      width: '100%',
      height: '100%',
      padding: 0,
      border: 0,
      opacity: 0,
      fontSize: 16,
      cursor: 'text',
      '&:disabled': { cursor: 'not-allowed' },
    },
    '& .SorbetCodeInput-cell': {
      display: 'grid',
      placeItems: 'center',
      flex: '0 1 auto',
      minWidth: 0,
      width: `calc(${size.height} + 4px)`,
      height: `calc(${size.height} + 8px)`,
      boxSizing: 'border-box',
      borderRadius: size.radius,
      fontSize: `calc(${size.fontSize} * 1.25)`,
      fontWeight: typography.fontWeight.semibold,
      fontVariantNumeric: 'tabular-nums',
      color: text.primary,
      transition: 'border-color 120ms ease-out, box-shadow 120ms ease-out',
      ...surfaceStyles(sorbetVariant, sorbetColor, isDark),
      ...($error && { borderColor: scale.main }),
      '& > span': { animation: 'sorbet-code-pop 140ms ease-out' },
      '@keyframes sorbet-code-pop': { from: { transform: 'scale(0.6)' } },
      [REDUCED_MOTION]: { transition: 'none', '& > span': { animation: 'none' } },
    },
    '& input:focus ~ [data-active]': {
      borderColor: scale.main,
      boxShadow: plain ? 'none' : `0 0 0 3px ${scale.alpha20}`,
    },
    '& input:disabled ~ .SorbetCodeInput-cell': { color: text.disabled },
    '& .MuiFormHelperText-root': {
      margin: `${sizing.spacing[2]} 0 0`,
      fontSize: typography.fontSize.xs,
      color: $error ? scale.main : text.secondary,
    },
  };
});

const PATTERNS = { numeric: /[^0-9]/g, alphanumeric: /[^0-9a-z]/gi };

export const CodeInput = React.forwardRef<HTMLInputElement, CodeInputProps>(
  (
    {
      variant = 'outlined',
      color = 'primary',
      size = 'md',
      length = 6,
      value,
      defaultValue = '',
      onChange,
      onComplete,
      mode = 'numeric',
      mask = false,
      label,
      helperText,
      error = false,
      id: idProp,
      className,
      style,
      onFocus,
      onKeyDown,
      onPointerUp,
      'aria-describedby': describedBy,
      ...rest
    },
    ref
  ) => {
    const autoId = React.useId();
    const id = idProp ?? autoId;
    const inputRef = React.useRef<HTMLInputElement>(null);
    React.useImperativeHandle(ref, () => inputRef.current as HTMLInputElement);

    const clean = (text: string) => text.replace(PATTERNS[mode], '').slice(0, length);
    const [inner, setInner] = React.useState(() => clean(defaultValue));
    const code = clean(value ?? inner);
    const [active, setActive] = React.useState(0);

    // Selects the character in a cell, so typing replaces it.
    const goTo = (index: number, filled = code.length) => {
      const cell = Math.max(0, Math.min(index, filled, length - 1));
      setActive(cell);
      inputRef.current?.setSelectionRange(cell, Math.min(cell + 1, filled));
    };

    const caret = React.useRef<number | null>(null);
    React.useLayoutEffect(() => {
      if (caret.current === null) return;
      goTo(caret.current);
      caret.current = null;
    });

    const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
      const el = event.target;
      const next = clean(el.value);
      caret.current = clean(el.value.slice(0, el.selectionStart ?? el.value.length)).length;
      setActive(Math.min(caret.current, length - 1));
      if (next === code) return;
      if (value === undefined) setInner(next);
      onChange?.(next);
      if (next.length === length) onComplete?.(next);
    };

    const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
      onKeyDown?.(event);
      if (event.defaultPrevented || event.shiftKey || event.metaKey || event.ctrlKey) return;
      const to = { ArrowLeft: active - 1, ArrowRight: active + 1, Home: 0, End: length }[event.key];
      if (to === undefined) return;
      event.preventDefault();
      goTo(to);
    };

    const helperId = helperText ? `${id}-helper` : undefined;
    return (
      <Root
        className={className}
        style={style}
        sorbetVariant={variant}
        sorbetColor={color}
        sorbetSize={size}
        $error={error}
      >
        {label && <label htmlFor={id}>{label}</label>}
        <div className="SorbetCodeInput-cells">
          <input
            autoComplete="one-time-code"
            autoCapitalize="off"
            autoCorrect="off"
            spellCheck={false}
            inputMode={mode === 'numeric' ? 'numeric' : 'text'}
            {...rest}
            ref={inputRef}
            id={id}
            type={mask ? 'password' : 'text'}
            value={code}
            onChange={handleChange}
            onKeyDown={handleKeyDown}
            onFocus={(event) => {
              goTo(code.length);
              onFocus?.(event);
            }}
            onPointerUp={(event) => {
              onPointerUp?.(event);
              const box = event.currentTarget.getBoundingClientRect();
              goTo(Math.floor(((event.clientX - box.left) / box.width) * length));
            }}
            aria-invalid={error || undefined}
            aria-describedby={[describedBy, helperId].filter(Boolean).join(' ') || undefined}
          />
          {Array.from({ length }, (_, i) => (
            <div
              key={i}
              className="SorbetCodeInput-cell"
              data-active={i === active || undefined}
              aria-hidden="true"
            >
              {code[i] && <span key={code[i]}>{mask ? '•' : code[i]}</span>}
            </div>
          ))}
        </div>
        {helperText && (
          <FormHelperText id={helperId} role={error ? 'alert' : undefined}>
            {helperText}
          </FormHelperText>
        )}
      </Root>
    );
  }
);
CodeInput.displayName = 'CodeInput';
