import {
  CircularProgress,
  InputAdornment,
  TextField as MuiTextField,
  TextFieldProps as MuiTextFieldProps,
} from '@mui/material';
import { fieldSizes, fieldStyles } from './internal/fieldStyles';
import { styled } from './internal/styled';
import * as React from 'react';

// =============================================================================
// TYPES
// =============================================================================

type SorbetVariant = 'solid' | 'soft' | 'outlined' | 'ghost' | 'plain';
type SorbetColor = 'primary' | 'secondary' | 'success' | 'warning' | 'danger' | 'info' | 'neutral';
type SorbetSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

export interface TextFieldProps extends Omit<MuiTextFieldProps, 'variant' | 'size' | 'color'> {
  /** Visual style variant */
  variant?: SorbetVariant;
  /** Color scheme */
  color?: SorbetColor;
  /** Size of the input */
  size?: SorbetSize;
  /** Show loading state */
  loading?: boolean;
  /** Start adornment icon/element */
  startIcon?: React.ReactNode;
  /** End adornment icon/element */
  endIcon?: React.ReactNode;
}

// =============================================================================
// STYLED COMPONENT
// =============================================================================

interface StyledProps {
  sorbetVariant: SorbetVariant;
  sorbetColor: SorbetColor;
  sorbetSize: SorbetSize;
}

const StyledTextField = styled(MuiTextField, {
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
    '& .MuiInputBase-root': field.root,
    '& .MuiInputLabel-root': field.label,
    '& .MuiFormHelperText-root': field.helperText,
  };
});

// =============================================================================
// COMPONENT
// =============================================================================

export const TextField = React.forwardRef<HTMLDivElement, TextFieldProps>(
  (
    {
      variant = 'outlined',
      color = 'primary',
      size = 'md',
      loading = false,
      startIcon,
      endIcon,
      disabled,
      slotProps,
      'aria-label': ariaLabel,
      'aria-labelledby': ariaLabelledby,
      ...restProps
    },
    ref
  ) => {
    // MUI v9 removed `InputProps` / `inputProps`; only `slotProps.input` and
    // `slotProps.htmlInput` exist in both v7 and v9. A v7 consumer may still pass
    // the legacy props, so they are read untyped and merged under the slot props.
    const {
      InputProps: legacyInputProps,
      inputProps: legacyHtmlInputProps,
      ...rest
    } = restProps as typeof restProps & {
      InputProps?: Record<string, unknown>;
      inputProps?: Record<string, unknown>;
    };
    // MUI puts aria-label on the outer FormControl <div>; the <input> needs it so a
    // field without a visible label can still be named.
    const ariaNameProps = {
      ...(ariaLabel !== undefined && { 'aria-label': ariaLabel }),
      ...(ariaLabelledby !== undefined && { 'aria-labelledby': ariaLabelledby }),
    };
    const externalHtmlInput = slotProps?.htmlInput;
    const htmlInputSlotProps =
      typeof externalHtmlInput === 'function'
        ? (ownerState: Parameters<typeof externalHtmlInput>[0]) => ({
            ...ariaNameProps,
            ...legacyHtmlInputProps,
            ...externalHtmlInput(ownerState),
            ...(loading && { 'aria-busy': true }),
          })
        : {
            ...ariaNameProps,
            ...legacyHtmlInputProps,
            ...externalHtmlInput,
            ...(loading && { 'aria-busy': true }),
          };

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

    const endAdornment = endIcon && <InputAdornment position="end">{endIcon}</InputAdornment>;

    // Sorbet's adornments win over the consumer's; otherwise theirs are kept.
    const externalInput = slotProps?.input;
    const withAdornments = (props: Record<string, unknown> | undefined) => {
      const merged: Record<string, unknown> = { ...legacyInputProps, ...props };
      return {
        ...merged,
        startAdornment: startAdornment || merged.startAdornment,
        endAdornment: endAdornment || merged.endAdornment,
      };
    };
    const inputSlotProps =
      typeof externalInput === 'function'
        ? (ownerState: Parameters<typeof externalInput>[0]) =>
            withAdornments(externalInput(ownerState) as Record<string, unknown>)
        : withAdornments(externalInput as Record<string, unknown> | undefined);

    return (
      <StyledTextField
        ref={ref}
        variant="outlined"
        sorbetVariant={variant}
        sorbetColor={color}
        sorbetSize={size}
        disabled={disabled || loading}
        {...(rest as any)}
        slotProps={{ ...slotProps, input: inputSlotProps, htmlInput: htmlInputSlotProps }}
      />
    );
  }
);
TextField.displayName = 'TextField';
