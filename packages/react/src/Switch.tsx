import {
  Box,
  CircularProgress,
  FormControlLabel,
  Switch as MuiSwitch,
  SwitchProps as MuiSwitchProps,
} from '@mui/material';
import { styled } from './internal/styled';
import {
  animations,
  colors,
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

export interface SwitchProps extends Omit<MuiSwitchProps, 'size' | 'color'> {
  /** Visual style variant */
  variant?: SorbetVariant;
  /** Color scheme */
  color?: SorbetColor;
  /** Switch size */
  size?: SorbetSize;
  /** Label text */
  label?: React.ReactNode;
  /** Show loading state */
  loading?: boolean;
}

// =============================================================================
// STYLE UTILITIES
// =============================================================================

const getColorScale = (color: SorbetColor, isDark: boolean) => colorScaleForMode(color, isDark);

const sizeConfig = {
  xs: { width: 32, height: 18, thumb: 14, translate: 14, label: typography.fontSize.xs },
  sm: { width: 40, height: 22, thumb: 18, translate: 18, label: typography.fontSize.sm },
  md: { width: 52, height: 28, thumb: 24, translate: 24, label: typography.fontSize.base },
  lg: { width: 64, height: 34, thumb: 30, translate: 30, label: typography.fontSize.lg },
  xl: { width: 76, height: 40, thumb: 36, translate: 36, label: typography.fontSize.xl },
};

// =============================================================================
// STYLED COMPONENTS
// =============================================================================

interface StyledProps {
  sorbetVariant: SorbetVariant;
  sorbetColor: SorbetColor;
  sorbetSize: SorbetSize;
}

const StyledSwitch = styled(MuiSwitch, {
  shouldForwardProp: (prop) =>
    !['sorbetVariant', 'sorbetColor', 'sorbetSize'].includes(prop as string),
})<StyledProps>(({ theme, sorbetVariant, sorbetColor, sorbetSize }) => {
  const isDark = theme.palette.mode === 'dark';
  const colorScale = getColorScale(sorbetColor, isDark);
  const { neutral } = colors.semantic;
  const sizeStyles = sizeConfig[sorbetSize];
  const padding = (sizeStyles.height - sizeStyles.thumb) / 2;

  const getVariantStyles = (checked: boolean) => {
    switch (sorbetVariant) {
      case 'solid':
        return checked
          ? { backgroundColor: colorScale.main, border: 'none' }
          : { backgroundColor: isDark ? neutral[700] : neutral[300], border: 'none' };
      case 'soft':
        return checked
          ? { backgroundColor: colorScale.alpha40, border: `2px solid ${colorScale.main}` }
          : {
              backgroundColor: isDark ? neutral[800] : neutral[200],
              border: `2px solid ${isDark ? neutral[600] : neutral[300]}`,
            };
      case 'outlined':
        return checked
          ? { backgroundColor: colorScale.alpha20, border: `2px solid ${colorScale.main}` }
          : { backgroundColor: 'transparent', border: `2px solid ${neutral[500]}` };
      case 'ghost':
        return checked
          ? { backgroundColor: colorScale.alpha12, border: `2px solid transparent` }
          : {
              backgroundColor: isDark ? neutral[800] : neutral[100],
              border: `2px solid transparent`,
            };
      case 'plain':
      default:
        return checked
          ? { backgroundColor: isDark ? neutral[600] : neutral[300], border: 'none' }
          : { backgroundColor: isDark ? neutral[700] : neutral[200], border: 'none' };
    }
  };

  const getThumbColor = (checked: boolean) => {
    if (!checked) return isDark ? neutral[400] : neutral[500];
    return sorbetVariant === 'solid' ? colorScale.contrastText : colorScale.main;
  };

  return {
    width: sizeStyles.width,
    height: sizeStyles.height,
    padding: 0,
    '& .MuiSwitch-switchBase': {
      padding: padding,
      transition: animations.transitions.button,
      color: getThumbColor(false),
      '&.Mui-checked': {
        transform: `translateX(${sizeStyles.translate}px)`,
        color: getThumbColor(true),
        '& + .MuiSwitch-track': {
          ...getVariantStyles(true),
          opacity: 1,
        },
      },
      '&.Mui-focusVisible': {
        outline: `2px solid ${colorScale.main}`,
        outlineOffset: '2px',
        borderRadius: '50%',
      },
      '&.Mui-disabled': {
        opacity: 0.5,
        '& + .MuiSwitch-track': {
          opacity: 0.5,
        },
      },
    },
    '& .MuiSwitch-thumb': {
      width: sizeStyles.thumb,
      height: sizeStyles.thumb,
      boxShadow: sizing.shadows.md,
      transition: animations.transitions.button,
    },
    '& .MuiSwitch-track': {
      ...getVariantStyles(false),
      opacity: 1,
      borderRadius: sizeStyles.height / 2,
      boxSizing: 'border-box',
      transition: animations.transitions.button,
    },
  };
});

const StyledLabel = styled(FormControlLabel, {
  shouldForwardProp: (prop) => prop !== 'sorbetSize',
})<{ sorbetSize: SorbetSize }>(({ theme, sorbetSize }) => ({
  margin: `0 ${sizing.spacing[4]} 0 0`,
  // Keeps switches in a list from touching.
  padding: `${sizing.spacing[1]} 0`,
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

const LoadingOverlay = styled(Box)<{ sorbetSize: SorbetSize }>(({ sorbetSize: _sunSize }) => ({
  position: 'absolute',
  top: '50%',
  left: '50%',
  transform: 'translate(-50%, -50%)',
}));

// =============================================================================
// COMPONENT
// =============================================================================

export const Switch = React.forwardRef<HTMLButtonElement, SwitchProps>(
  (
    {
      variant = 'solid',
      color = 'primary',
      size = 'md',
      label,
      loading = false,
      disabled,
      slotProps,
      'aria-label': ariaLabel,
      'aria-labelledby': ariaLabelledby,
      'aria-describedby': ariaDescribedby,
      ...restProps
    },
    ref
  ) => {
    const sizeStyles = sizeConfig[size];
    // Naming attributes belong on the <input role="switch">, not MUI's wrapper span,
    // so a switch without a visible label can still be named.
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
    const loadingSize = sizeStyles.thumb * 0.6;

    const switchElement = (
      <Box sx={{ position: 'relative', display: 'inline-flex' }} aria-busy={loading || undefined}>
        <StyledSwitch
          ref={ref}
          sorbetVariant={variant}
          sorbetColor={color}
          sorbetSize={size}
          disabled={disabled || loading}
          {...(rest as any)}
          slotProps={{ ...slotProps, input: inputSlotProps }}
        />
        {loading && (
          <LoadingOverlay sorbetSize={size}>
            <CircularProgress size={loadingSize} color="inherit" aria-label="Loading" />
          </LoadingOverlay>
        )}
      </Box>
    );

    if (label) {
      return (
        <StyledLabel
          sorbetSize={size}
          control={switchElement}
          label={label}
          disabled={disabled || loading}
        />
      );
    }

    return switchElement;
  }
);
Switch.displayName = 'Switch';
