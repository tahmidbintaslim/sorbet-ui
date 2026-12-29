'use client';

import {
  Autocomplete as MuiAutocomplete,
  AutocompleteProps as MuiAutocompleteProps,
  Paper,
  TextField,
  TextFieldProps,
} from '@mui/material';
import { fieldSizes, fieldStyles } from './internal/fieldStyles';
import { mergeStyles, styled } from './internal/styled';
import {
  colors,
  colorScaleForMode,
  radius,
  shadows,
  sizing,
  textColorsForMode,
  typography,
} from '@sorbet-ui/tokens';
import * as React from 'react';
import { Chip, ChipProps } from './Chip';

// ─────────────────────────────────────────────────────────────────────────────
// Type Definitions
// ─────────────────────────────────────────────────────────────────────────────

export type AutocompleteVariant = 'solid' | 'soft' | 'outlined' | 'ghost' | 'plain';
export type AutocompleteColor =
  'primary' | 'secondary' | 'success' | 'warning' | 'danger' | 'info' | 'neutral';
export type AutocompleteSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

interface StyledProps {
  $variant: AutocompleteVariant;
  $color: AutocompleteColor;
  $size: AutocompleteSize;
  $fullWidth?: boolean;
}

// Tags fit inside a single-line field of the same size.
const chipSizes = { xs: 'xs', sm: 'xs', md: 'sm', lg: 'sm', xl: 'md' } as const;

// ─────────────────────────────────────────────────────────────────────────────
// Styled Components
// ─────────────────────────────────────────────────────────────────────────────

const StyledAutocomplete = styled(MuiAutocomplete, {
  shouldForwardProp: (prop) =>
    !['$variant', '$color', '$size', '$fullWidth'].includes(prop as string),
})<StyledProps>(({ theme, $variant, $color, $size, $fullWidth }) => {
  const field = fieldStyles({
    variant: $variant,
    color: $color,
    size: $size,
    isDark: theme.palette.mode === 'dark',
    input: '.MuiAutocomplete-input',
    padRoot: true,
  });

  return {
    width: $fullWidth ? '100%' : 'auto',
    fontFamily: typography.fontFamily.sans,
    '& .MuiInputBase-root': mergeStyles(field.root, {
      // The right side stays MUI's: it reserves room for the clear and open buttons.
      paddingTop: 0,
      paddingBottom: 0,
      '& .MuiAutocomplete-tag': { margin: '2px 4px 2px 0' },
      '& .MuiAutocomplete-endAdornment .MuiSvgIcon-root': { fontSize: fieldSizes[$size].iconSize },
    }),
    '& .MuiInputLabel-root': field.label,
    '& .MuiFormHelperText-root': field.helperText,
  };
});

const StyledPaper = styled(Paper)(({ theme }) => {
  const isDark = theme.palette.mode === 'dark';
  const neutral = colors.semantic.neutral;
  const primary = colorScaleForMode('primary', isDark);
  const text = textColorsForMode(isDark);

  return {
    borderRadius: radius.md,
    boxShadow: shadows.lg,
    marginTop: 4,
    fontFamily: typography.fontFamily.sans,
    '& .MuiAutocomplete-listbox': {
      padding: sizing.spacing[1],
      '& .MuiAutocomplete-option': {
        borderRadius: radius.sm,
        margin: '2px 0',
        '&[aria-selected="true"]': {
          backgroundColor: isDark ? primary.alpha20 : primary.alpha12,
        },
        '&.Mui-focused': {
          backgroundColor: isDark ? neutral[700] : neutral[100],
        },
        '&[aria-selected="true"].Mui-focused': {
          backgroundColor: isDark ? primary.alpha30 : primary.alpha20,
        },
      },
    },
    '& .MuiAutocomplete-noOptions': {
      padding: sizing.spacing[3],
      color: text.secondary,
    },
    '& .MuiAutocomplete-loading': {
      padding: sizing.spacing[3],
      color: text.secondary,
    },
  };
});

const OptionDescription = styled('span')(({ theme }) => ({
  display: 'block',
  fontSize: '0.75rem',
  color: textColorsForMode(theme.palette.mode === 'dark').secondary,
}));

// ─────────────────────────────────────────────────────────────────────────────
// AutocompleteChip Component
// ─────────────────────────────────────────────────────────────────────────────

interface AutocompleteChipProps {
  label: string;
  onDelete?: () => void;
  variant: AutocompleteVariant;
  color: AutocompleteColor;
  size: AutocompleteSize;
  disabled?: boolean;
}

const chipVariantFor: Record<AutocompleteVariant, ChipProps['variant']> = {
  solid: 'solid',
  soft: 'soft',
  outlined: 'soft',
  ghost: 'soft',
  plain: 'soft',
};

const AutocompleteChip = React.forwardRef<HTMLDivElement, AutocompleteChipProps>(
  ({ label, onDelete, variant, color, size, disabled, ...props }, ref) => (
    <Chip
      ref={ref}
      label={label}
      size={chipSizes[size]}
      variant={chipVariantFor[variant]}
      color={color}
      onDelete={disabled ? undefined : onDelete}
      disabled={disabled}
      disableAnimation
      {...props}
    />
  )
);

AutocompleteChip.displayName = 'AutocompleteChip';

// ─────────────────────────────────────────────────────────────────────────────
// Autocomplete Props
// ─────────────────────────────────────────────────────────────────────────────

export interface AutocompleteOption {
  label: string;
  value: string | number;
  group?: string;
  disabled?: boolean;
  icon?: React.ReactNode;
  description?: string;
}

export interface SorbetAutocompleteProps<
  T = AutocompleteOption,
  Multiple extends boolean | undefined = false,
  DisableClearable extends boolean | undefined = false,
  FreeSolo extends boolean | undefined = false,
> extends Omit<
  MuiAutocompleteProps<T, Multiple, DisableClearable, FreeSolo>,
  'renderInput' | 'size'
> {
  /** Visual variant of the autocomplete */
  variant?: AutocompleteVariant;
  /** Color theme of the autocomplete */
  color?: AutocompleteColor;
  /** Size of the autocomplete */
  size?: AutocompleteSize;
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
  /** Custom render input function */
  renderInput?: MuiAutocompleteProps<T, Multiple, DisableClearable, FreeSolo>['renderInput'];
}

// ─────────────────────────────────────────────────────────────────────────────
// Autocomplete Component
// ─────────────────────────────────────────────────────────────────────────────

function AutocompleteInner<
  T = AutocompleteOption,
  Multiple extends boolean | undefined = false,
  DisableClearable extends boolean | undefined = false,
  FreeSolo extends boolean | undefined = false,
>(
  props: SorbetAutocompleteProps<T, Multiple, DisableClearable, FreeSolo>,
  ref: React.ForwardedRef<HTMLDivElement>
) {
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
    options,
    multiple,
    freeSolo,
    renderInput: customRenderInput,
    renderValue,
    renderOption,
    getOptionLabel: getOptionLabelProp,
    slots,
    ...restProps
  } = props;
  // MUI v9 removed `PaperComponent`; `slots.paper` exists in v7 and v9. A v7
  // consumer may still pass `PaperComponent`, so it is read untyped and honored.
  const { PaperComponent: legacyPaper, ...rest } = restProps as typeof restProps & {
    PaperComponent?: React.ElementType;
  };

  const getOptionLabel = (option: T): string => {
    if (getOptionLabelProp) {
      return getOptionLabelProp(option);
    }
    if (typeof option === 'string') {
      return option;
    }
    if (typeof option === 'object' && option !== null && 'label' in option) {
      return (option as unknown as AutocompleteOption).label;
    }
    return String(option);
  };

  const defaultRenderInput = (params: any) => (
    <TextField
      {...params}
      label={label}
      placeholder={placeholder}
      helperText={helperText}
      error={error}
      required={required}
      variant="outlined"
      {...inputProps}
    />
  );

  // `renderValue` replaces `renderTags` (removed in MUI v9) and exists in v7.3 too.
  // With `multiple`, MUI calls it with the selected values and `getItemProps`.
  const defaultRenderValue = (value: T[], getItemProps: any) =>
    value.map((option: T, index: number) => {
      const { key, ...tagProps } = getItemProps({ index });
      return (
        <AutocompleteChip
          key={key}
          label={getOptionLabel(option)}
          variant={variant}
          color={color}
          size={size}
          disabled={disabled}
          {...tagProps}
        />
      );
    });

  const defaultRenderOption = (
    props: React.HTMLAttributes<HTMLLIElement> & { key: React.Key },
    option: T
  ) => {
    const { key, ...otherProps } = props;
    const opt = option as unknown as AutocompleteOption;

    if (typeof option === 'object' && option !== null && 'icon' in option) {
      return (
        <li key={key} {...otherProps}>
          <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            {opt.icon}
            <span>
              {opt.label}
              {opt.description && <OptionDescription>{opt.description}</OptionDescription>}
            </span>
          </span>
        </li>
      );
    }

    return (
      <li key={key} {...otherProps}>
        {getOptionLabel(option)}
      </li>
    );
  };

  return (
    <StyledAutocomplete
      ref={ref}
      options={options}
      multiple={multiple}
      freeSolo={freeSolo}
      disabled={disabled}
      getOptionLabel={getOptionLabel}
      renderInput={customRenderInput || defaultRenderInput}
      renderValue={renderValue || (multiple ? (defaultRenderValue as never) : undefined)}
      renderOption={renderOption || defaultRenderOption}
      slots={{ paper: legacyPaper ?? StyledPaper, ...slots }}
      $variant={variant}
      $color={color}
      $size={size}
      $fullWidth={fullWidth}
      {...(rest as any)}
    />
  );
}

export const Autocomplete = React.forwardRef(AutocompleteInner) as <
  T = AutocompleteOption,
  Multiple extends boolean | undefined = false,
  DisableClearable extends boolean | undefined = false,
  FreeSolo extends boolean | undefined = false,
>(
  props: SorbetAutocompleteProps<T, Multiple, DisableClearable, FreeSolo> & {
    ref?: React.ForwardedRef<HTMLDivElement>;
  }
) => React.ReactElement;

(Autocomplete as any).displayName = 'Autocomplete';

export default Autocomplete;
