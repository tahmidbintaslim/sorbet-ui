import {
  Box,
  CircularProgress,
  FormControlLabel,
  Radio as MuiRadio,
  RadioProps as MuiRadioProps,
} from '@mui/material';
import { choiceStyles } from './internal/choiceStyles';
import { styled } from './internal/styled';
import { schemeSx } from '@sorbet-ui/theme';
import {
  animations,
  colorScaleForMode,
  sizing,
  textColorsForMode,
  typography,
} from '@sorbet-ui/tokens';
import * as React from 'react';
import {
  mergeInputSlotProps,
  pickAriaNameProps,
  takeLegacyInputProps,
} from './internal/inputSlotProps';

// =============================================================================
// TYPES
// =============================================================================

type SorbetVariant = 'solid' | 'soft' | 'outlined' | 'ghost' | 'plain';
type SorbetColor = 'primary' | 'secondary' | 'success' | 'warning' | 'danger' | 'info' | 'neutral';
type SorbetSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

export interface RadioProps extends Omit<MuiRadioProps, 'size' | 'color'> {
  /** Visual style variant */
  variant?: SorbetVariant;
  /** Color scheme */
  color?: SorbetColor;
  /** Radio size */
  size?: SorbetSize;
  /** Label text */
  label?: React.ReactNode;
  /** Show loading state */
  loading?: boolean;
}

// =============================================================================
// STYLE UTILITIES
// =============================================================================

const sizeConfig = {
  xs: { radio: 16, dot: 6, label: typography.fontSize.xs },
  sm: { radio: 18, dot: 7, label: typography.fontSize.sm },
  md: { radio: 22, dot: 9, label: typography.fontSize.base },
  lg: { radio: 26, dot: 11, label: typography.fontSize.lg },
  xl: { radio: 32, dot: 14, label: typography.fontSize.xl },
};

// =============================================================================
// CUSTOM RADIO ICONS
// =============================================================================

interface IconProps {
  size: number;
  dotSize: number;
  variant: SorbetVariant;
  color: SorbetColor;
  checked?: boolean;
}

const RadioIcon = ({ size, dotSize, variant, color, checked }: IconProps) => {
  const baseStyles: React.CSSProperties = {
    width: size,
    height: size,
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    transition: animations.transitions.button,
  };

  return (
    <Box
      sx={schemeSx((theme) => {
        const isDark = theme.palette.mode === 'dark';
        return {
          ...baseStyles,
          ...choiceStyles(variant, colorScaleForMode(color, isDark), isDark, Boolean(checked)),
        };
      })}
    >
      {checked && (
        <Box
          sx={{
            width: dotSize,
            height: dotSize,
            borderRadius: '50%',
            backgroundColor: 'currentColor',
            transition: animations.transitions.scale,
          }}
        />
      )}
    </Box>
  );
};

// =============================================================================
// STYLED COMPONENTS
// =============================================================================

interface StyledProps {
  sorbetSize: SorbetSize;
}

const StyledRadio = styled(MuiRadio, {
  shouldForwardProp: (prop) => prop !== 'sorbetSize',
})<StyledProps>(({ theme }) => ({
  padding: sizing.spacing[1],
  '&:hover': {
    backgroundColor: 'transparent',
  },
  '&.Mui-focusVisible': {
    outline: `2px solid ${colorScaleForMode('primary', theme.palette.mode === 'dark').main}`,
    outlineOffset: '2px',
    borderRadius: '50%',
  },
  '&.Mui-disabled': {
    opacity: 0.5,
  },
}));

const StyledLabel = styled(FormControlLabel, {
  shouldForwardProp: (prop) => prop !== 'sorbetSize',
})<{ sorbetSize: SorbetSize }>(({ theme, sorbetSize }) => ({
  margin: `0 ${sizing.spacing[4]} 0 0`,
  gap: sizing.spacing[2],
  '& .MuiFormControlLabel-label': {
    fontSize: sizeConfig[sorbetSize].label,
    fontFamily: typography.fontFamily.sans,
    color: textColorsForMode(theme.palette.mode === 'dark').primary,
    '&.Mui-disabled': {
      color: textColorsForMode(theme.palette.mode === 'dark').disabled,
    },
  },
}));

// =============================================================================
// COMPONENT
// =============================================================================

export const Radio = React.forwardRef<HTMLButtonElement, RadioProps>(
  (
    {
      variant = 'outlined',
      color = 'primary',
      size = 'md',
      label,
      loading = false,
      checked,
      disabled,
      slotProps,
      'aria-label': ariaLabel,
      'aria-labelledby': ariaLabelledby,
      'aria-describedby': ariaDescribedby,
      ...restProps
    },
    ref
  ) => {
    // Naming attributes belong on the <input>, not MUI's wrapper span, so a radio
    // without a visible label can still be named.
    const [legacyInputProps, rest] = takeLegacyInputProps(restProps);
    const inputSlotProps = mergeInputSlotProps(
      pickAriaNameProps({
        'aria-label': ariaLabel,
        'aria-labelledby': ariaLabelledby,
        'aria-describedby': ariaDescribedby,
      }),
      legacyInputProps,
      slotProps?.input as Parameters<typeof mergeInputSlotProps>[2]
    );
    const sizeStyles = sizeConfig[size];

    const radioElement = (
      <StyledRadio
        ref={ref}
        sorbetSize={size}
        checked={checked}
        disabled={disabled || loading}
        slotProps={{ ...slotProps, input: inputSlotProps as never }}
        aria-busy={loading || undefined}
        icon={
          loading ? (
            <CircularProgress size={sizeStyles.dot * 2} color="inherit" aria-label="Loading" />
          ) : (
            <RadioIcon
              size={sizeStyles.radio}
              dotSize={sizeStyles.dot}
              variant={variant}
              color={color}
            />
          )
        }
        checkedIcon={
          <RadioIcon
            size={sizeStyles.radio}
            dotSize={sizeStyles.dot}
            variant={variant}
            color={color}
            checked
          />
        }
        {...rest}
      />
    );

    if (label) {
      return (
        <StyledLabel
          sorbetSize={size}
          control={radioElement}
          label={label}
          disabled={disabled || loading}
        />
      );
    }

    return radioElement;
  }
);
Radio.displayName = 'Radio';
