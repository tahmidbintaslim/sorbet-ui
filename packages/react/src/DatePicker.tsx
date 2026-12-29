'use client';

import { TextFieldProps } from '@mui/material';
import { fieldSizes, fieldStyles } from './internal/fieldStyles';
import { mergeStyles, styled } from './internal/styled';
import { schemeSx } from '@sorbet-ui/theme';
import {
  LocalizationProvider,
  DatePicker as MuiDatePicker,
  DatePickerProps as MuiDatePickerProps,
} from '@mui/x-date-pickers';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import dayjs, { Dayjs } from 'dayjs';
import { colorScaleForMode, sizing, solidActiveShade } from '@sorbet-ui/tokens';
import * as React from 'react';

// ─────────────────────────────────────────────────────────────────────────────
// Type Definitions
// ─────────────────────────────────────────────────────────────────────────────

export type DatePickerVariant = 'solid' | 'soft' | 'outlined' | 'ghost' | 'plain';
export type DatePickerColor =
  'primary' | 'secondary' | 'success' | 'warning' | 'danger' | 'info' | 'neutral';
export type DatePickerSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

interface StyledProps {
  $variant: DatePickerVariant;
  $color: DatePickerColor;
  $size: DatePickerSize;
  $fullWidth?: boolean;
}

// ─────────────────────────────────────────────────────────────────────────────
// Styled DatePicker Wrapper
// ─────────────────────────────────────────────────────────────────────────────

const DatePickerWrapper = styled('div', {
  shouldForwardProp: (prop) =>
    !['$variant', '$color', '$size', '$fullWidth'].includes(prop as string),
})<StyledProps>(({ theme, $variant, $color, $size, $fullWidth }) => {
  const field = fieldStyles({
    variant: $variant,
    color: $color,
    size: $size,
    isDark: theme.palette.mode === 'dark',
    outline: '.MuiPickersOutlinedInput-notchedOutline',
    input: '.MuiPickersInputBase-sectionsContainer',
    padRoot: true,
  });

  return {
    width: $fullWidth ? '100%' : 'auto',
    display: 'inline-flex',
    '& .MuiPickersInputBase-root': mergeStyles(field.root, {
      paddingRight: $variant === 'plain' ? 0 : fieldSizes[$size].padX,
      '& .MuiSvgIcon-root': { fontSize: fieldSizes[$size].iconSize },
    }),
    '& .MuiInputLabel-root': field.label,
    '& .MuiFormHelperText-root': field.helperText,
    '& .MuiPickersTextField-root': {
      width: $fullWidth ? '100%' : 'auto',
    },
  };
});

// ─────────────────────────────────────────────────────────────────────────────
// DatePicker Props
// ─────────────────────────────────────────────────────────────────────────────

export interface SorbetDatePickerProps extends Omit<MuiDatePickerProps, 'renderInput'> {
  /** Visual variant of the date picker */
  variant?: DatePickerVariant;
  /** Color theme of the date picker */
  color?: DatePickerColor;
  /** Size of the date picker */
  size?: DatePickerSize;
  /** Label for the input */
  label?: string;
  /** Placeholder text */
  placeholder?: string;
  /** Helper text displayed below the input */
  helperText?: string;
  /** Error state */
  error?: boolean;
  /** Whether input takes full width */
  fullWidth?: boolean;
  /** Whether the field is required */
  required?: boolean;
  /** Custom input props */
  inputProps?: Partial<TextFieldProps>;
}

// ─────────────────────────────────────────────────────────────────────────────
// DatePicker Component
// ─────────────────────────────────────────────────────────────────────────────

export const DatePicker = React.forwardRef<HTMLDivElement, SorbetDatePickerProps>((props, ref) => {
  const {
    variant = 'outlined',
    color = 'primary',
    size = 'md',
    label,
    placeholder,
    helperText,
    error = false,
    fullWidth = false,
    required = false,
    disabled = false,
    inputProps,
    value,
    onChange,
    ...rest
  } = props;

  return (
    <LocalizationProvider dateAdapter={AdapterDayjs}>
      <DatePickerWrapper
        ref={ref}
        $variant={variant}
        $color={color}
        $size={size}
        $fullWidth={fullWidth}
        className={disabled ? 'Mui-disabled' : undefined}
      >
        <MuiDatePicker
          value={value}
          onChange={onChange}
          disabled={disabled}
          slotProps={{
            // MUI X v8 types this slot as TextField | PickersTextField props, v9 as
            // PickersTextField props only (no `placeholder`). The props are the same
            // at runtime in both, so the object is cast to fit either version.
            textField: {
              label,
              placeholder,
              helperText,
              error,
              required,
              variant: 'outlined',
              fullWidth,
              ...inputProps,
            } as never,
            popper: {
              sx: schemeSx((theme) => {
                const scale = colorScaleForMode(color, theme.palette.mode === 'dark');
                const selected = {
                  backgroundColor: scale.main,
                  color: scale.contrastText,
                  '&:hover, &:focus': { backgroundColor: solidActiveShade(scale) },
                };
                return {
                  '& .MuiPaper-root': {
                    borderRadius: sizing.radius.lg,
                    boxShadow: sizing.shadows.lg,
                  },
                  // MUI X v8 names the day `MuiPickersDay`, v9 `MuiPickerDay`.
                  '& .MuiPickersDay-root, & .MuiPickerDay-root': {
                    borderRadius: sizing.radius.full,
                    '&:hover': { backgroundColor: scale.alpha12 },
                    '&.Mui-selected': selected,
                  },
                  '& .MuiYearCalendar-button, & .MuiMonthCalendar-button': {
                    borderRadius: sizing.radius.md,
                    '&.Mui-selected': selected,
                  },
                };
              }),
            },
          }}
          {...rest}
        />
      </DatePickerWrapper>
    </LocalizationProvider>
  );
});

DatePicker.displayName = 'DatePicker';

export default DatePicker;

// ─────────────────────────────────────────────────────────────────────────────
// Re-export dayjs for convenience
// ─────────────────────────────────────────────────────────────────────────────

export { dayjs };
export type { Dayjs };
