import {
  CircularProgress,
  FormControl,
  FormHelperText,
  InputAdornment,
  InputLabel,
  MenuItem,
  Select as MuiSelect,
  SelectProps as MuiSelectProps,
} from '@mui/material';
import { fieldSizes, fieldStyles } from './internal/fieldStyles';
import { mergeStyles, styled } from './internal/styled';
import * as React from 'react';

// =============================================================================
// TYPES
// =============================================================================

type SorbetVariant = 'solid' | 'soft' | 'outlined' | 'ghost' | 'plain';
type SorbetColor = 'primary' | 'secondary' | 'success' | 'warning' | 'danger' | 'info' | 'neutral';
type SorbetSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

export interface SelectProps extends Omit<MuiSelectProps<string>, 'variant' | 'size' | 'color'> {
  /** Visual style variant */
  variant?: SorbetVariant;
  /** Color scheme */
  color?: SorbetColor;
  /** Select size */
  size?: SorbetSize;
  /** Show loading state */
  loading?: boolean;
  /** Helper text */
  helperText?: React.ReactNode;
  /** Start adornment icon/element */
  startIcon?: React.ReactNode;
}

// =============================================================================
// STYLED COMPONENT
// =============================================================================

interface StyledProps {
  sorbetVariant: SorbetVariant;
  sorbetColor: SorbetColor;
  sorbetSize: SorbetSize;
}

const StyledSelect = styled(MuiSelect, {
  shouldForwardProp: (prop) =>
    !['sorbetVariant', 'sorbetColor', 'sorbetSize'].includes(prop as string),
})<StyledProps>(({ theme, sorbetVariant, sorbetColor, sorbetSize }) => {
  const { padX, iconSize } = fieldSizes[sorbetSize];
  const { root } = fieldStyles({
    variant: sorbetVariant,
    color: sorbetColor,
    size: sorbetSize,
    isDark: theme.palette.mode === 'dark',
    input: '.MuiSelect-select',
  });
  return mergeStyles(root, {
    '& .MuiSelect-icon': { fontSize: iconSize, right: sorbetVariant === 'plain' ? 0 : padX / 2 },
  });
});

const StyledFormControl = styled(FormControl, {
  shouldForwardProp: (prop) =>
    !['sorbetVariant', 'sorbetColor', 'sorbetSize'].includes(prop as string),
})<StyledProps>(({ theme, sorbetVariant, sorbetColor, sorbetSize }) => {
  const field = fieldStyles({
    variant: sorbetVariant,
    color: sorbetColor,
    size: sorbetSize,
    isDark: theme.palette.mode === 'dark',
  });
  return {
    '& .MuiInputLabel-root': field.label,
    '& .MuiFormHelperText-root': field.helperText,
  };
});

// =============================================================================
// COMPONENT
// =============================================================================

export const Select = React.forwardRef<HTMLDivElement, SelectProps>(
  (
    {
      variant = 'outlined',
      color = 'primary',
      size = 'md',
      loading = false,
      label,
      helperText,
      error,
      disabled,
      startIcon,
      children,
      inputProps,
      SelectDisplayProps,
      'aria-label': ariaLabel,
      'aria-labelledby': ariaLabelledby,
      'aria-describedby': ariaDescribedby,
      ...rest
    },
    ref
  ) => {
    // Link the visible label to the combobox so screen readers announce it.
    const autoId = React.useId();
    const labelId = (rest as { labelId?: string }).labelId ?? `${autoId}-label`;
    // MUI only names the combobox from `inputProps['aria-label']` and from the
    // display's aria-labelledby, so forward the naming props there. Without a
    // visible label, aria-labelledby would otherwise point at nothing useful.
    const hasVisibleLabel = Boolean(label);
    const mergedInputProps = {
      ...(ariaLabel !== undefined && { 'aria-label': ariaLabel }),
      ...(ariaDescribedby !== undefined && { 'aria-describedby': ariaDescribedby }),
      ...inputProps,
    };
    const mergedDisplayProps = {
      ...SelectDisplayProps,
      ...(ariaLabelledby !== undefined
        ? { 'aria-labelledby': ariaLabelledby }
        : // Let aria-label name the combobox instead of the selected value.
          ariaLabel !== undefined && !hasVisibleLabel && { 'aria-labelledby': undefined }),
      ...(loading && { 'aria-busy': true }),
    } as React.HTMLAttributes<HTMLDivElement>;

    const startAdornment = (startIcon || loading) && (
      <InputAdornment position="start">
        {loading ? (
          <CircularProgress
            size={fieldSizes[size].iconSize - 4}
            color="inherit"
            aria-label="Loading"
          />
        ) : (
          startIcon
        )}
      </InputAdornment>
    );

    return (
      <StyledFormControl
        sorbetVariant={variant}
        sorbetSize={size}
        sorbetColor={color}
        error={error}
        disabled={disabled || loading}
        fullWidth
      >
        {label && <InputLabel id={labelId}>{label}</InputLabel>}
        <StyledSelect
          ref={ref}
          variant="outlined"
          sorbetVariant={variant}
          sorbetColor={color}
          sorbetSize={size}
          label={label}
          disabled={disabled || loading}
          error={error}
          startAdornment={startAdornment}
          inputProps={mergedInputProps}
          SelectDisplayProps={mergedDisplayProps}
          {...(rest as any)}
          labelId={label ? labelId : (rest as { labelId?: string }).labelId}
        >
          {children}
        </StyledSelect>
        {helperText && <FormHelperText>{helperText}</FormHelperText>}
      </StyledFormControl>
    );
  }
);
Select.displayName = 'Select';

export { MenuItem };
