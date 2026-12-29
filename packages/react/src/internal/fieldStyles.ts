import type { SorbetColor, SorbetSize, SorbetVariant } from '@sorbet-ui/core';
import {
  animations,
  colors,
  colorScaleForMode,
  sizing,
  textColorsForMode,
  typography,
} from '@sorbet-ui/tokens';
import { mergeStyles } from './styled';

// One look for every text input (TextField, Select, Autocomplete, DatePicker), so
// fields of the same size and variant line up in a form.

const { input } = sizing.componentSizes;

/** `labelSize` is the size of the label once it floats onto the border. */
export const fieldSizes = {
  xs: { ...input.xs, padX: 8, labelSize: 11, iconSize: 14, radius: sizing.radius.sm },
  sm: { ...input.sm, padX: 12, labelSize: 11, iconSize: 16, radius: sizing.radius.md },
  md: { ...input.md, padX: 14, labelSize: 12, iconSize: 20, radius: sizing.radius.md },
  lg: { ...input.lg, padX: 16, labelSize: 13, iconSize: 22, radius: sizing.radius.lg },
  xl: { ...input.xl, padX: 18, labelSize: 14, iconSize: 24, radius: sizing.radius.lg },
};

export interface FieldStyleOptions {
  variant: SorbetVariant;
  color: SorbetColor;
  size: SorbetSize;
  isDark: boolean;
  /** Selector of the border element. MUI X pickers name it differently. */
  outline?: string;
  /** Selector of the element that holds the value. */
  input?: string;
  /** Put the side padding on the root, for inputs that share it with tags or sections. */
  padRoot?: boolean;
}

// MUI's input line height is 1.4375em; half of it centers the text and the label.
const HALF_LINE = '0.71875em';
// iOS zooms the page when a focused field's text is smaller than 16px.
const TOUCH = '@media (pointer: coarse)';

export function fieldStyles({
  variant,
  color,
  size,
  isDark,
  outline = '.MuiOutlinedInput-notchedOutline',
  input: inputSelector = '.MuiInputBase-input',
  padRoot = false,
}: FieldStyleOptions) {
  const scale = colorScaleForMode(color, isDark);
  const danger = colorScaleForMode('danger', isDark);
  const text = textColorsForMode(isDark);
  const { neutral } = colors.semantic;
  const config = fieldSizes[size];
  const plain = variant === 'plain';
  const padX = plain ? 0 : config.padX;
  const padY = `calc(${config.height} / 2 - ${HALF_LINE})`;
  const fontPx = parseFloat(config.fontSize) * 16;
  const touch = fontPx < 16 ? { [TOUCH]: { fontSize: '1rem' } } : {};

  const border = (borderColor: string) => ({
    [`& ${outline}`]: { borderWidth: plain ? '0 0 2px' : '2px', borderColor },
  });

  const base = {
    fontFamily: typography.fontFamily.sans,
    fontSize: config.fontSize,
    minHeight: config.height,
    borderRadius: plain ? 0 : config.radius,
    transition: animations.transitions.input,
    ...touch,
    ...(padRoot && { paddingLeft: padX }),
    [`& ${outline}`]: {
      borderRadius: 'inherit',
      // The notch starts where the label's text does: 2px border + 5px label inset.
      padding: `0 ${Math.max(padX - 7, 0)}px`,
      '& legend': {
        fontSize: `${config.labelSize / fontPx}em`,
        fontWeight: typography.fontWeight.medium,
        // The solid label floats above the fill, so its border needs no gap.
        ...(variant === 'solid' && { maxWidth: '0.01px' }),
      },
    },
    [`& ${inputSelector}`]: {
      padding: `${padY} ${padRoot ? 0 : padX}px`,
      '&::placeholder': { color: isDark ? neutral[400] : neutral[600], opacity: 1 },
    },
    '& .MuiInputAdornment-root': {
      color: isDark ? neutral[400] : neutral[500],
      '& > .MuiSvgIcon-root': { fontSize: config.iconSize },
    },
    ...(!padRoot && {
      '&.MuiInputBase-adornedStart': {
        paddingLeft: padX,
        [`& ${inputSelector}`]: { paddingLeft: 0 },
      },
      '&.MuiInputBase-adornedEnd': {
        paddingRight: padX,
        [`& ${inputSelector}`]: { paddingRight: 0 },
      },
      '&.MuiInputBase-multiline': {
        padding: `${padY} ${padX}px`,
        [`& ${inputSelector}`]: { padding: 0 },
      },
    }),
  };

  const variants = {
    solid: {
      rest: { backgroundColor: scale.alpha12, ...border('transparent') },
      hover: { backgroundColor: scale.alpha20, ...border('transparent') },
      focus: { backgroundColor: scale.alpha12 },
    },
    soft: {
      rest: {
        backgroundColor: isDark ? neutral[800] : neutral[100],
        ...border(isDark ? neutral[700] : neutral[200]),
      },
      hover: { backgroundColor: isDark ? neutral[700] : neutral[200], ...border(scale.light) },
      focus: { backgroundColor: isDark ? neutral[900] : colors.backgrounds.light.paper },
    },
    outlined: {
      rest: { backgroundColor: 'transparent', ...border(isDark ? neutral[600] : neutral[300]) },
      hover: border(scale.light),
      focus: {},
    },
    ghost: {
      rest: { backgroundColor: 'transparent', ...border('transparent') },
      hover: {
        backgroundColor: isDark ? neutral[800] : neutral[100],
        ...border('transparent'),
      },
      focus: { backgroundColor: 'transparent' },
    },
    plain: {
      rest: { backgroundColor: 'transparent', ...border(isDark ? neutral[600] : neutral[300]) },
      hover: border(scale.light),
      focus: {},
    },
  }[variant];

  const root = mergeStyles(base, variants.rest, {
    '&:hover:not(.Mui-disabled):not(.Mui-focused):not(.Mui-error)': variants.hover,
    '&.Mui-focused': {
      ...variants.focus,
      ...border(scale.main),
      boxShadow: plain ? 'none' : `0 0 0 3px ${scale.alpha20}`,
    },
    '&.Mui-error': {
      ...(variant === 'solid' && { backgroundColor: danger.alpha12 }),
      ...border(danger.main),
      '&.Mui-focused': { boxShadow: plain ? 'none' : `0 0 0 3px ${danger.alpha20}` },
    },
    // No opacity: fading the whole field would drop its text below 4.5:1.
    '&.Mui-disabled': {
      cursor: 'not-allowed',
      color: text.disabled,
      ...border(
        variant === 'outlined' || plain ? (isDark ? neutral[700] : neutral[200]) : 'transparent'
      ),
      [`& ${inputSelector}`]: { cursor: 'not-allowed', WebkitTextFillColor: text.disabled },
      '& .MuiInputAdornment-root': { color: text.disabled },
    },
  });

  const labelScale = config.labelSize / fontPx;
  const label = {
    fontFamily: typography.fontFamily.sans,
    fontSize: config.fontSize,
    fontWeight: typography.fontWeight.medium,
    color: isDark ? neutral[400] : neutral[600],
    transform: `translate(${padX}px, ${padY})`,
    ...touch,
    // An empty field's label sits on the fill, which gets lighter on hover.
    ...(isDark &&
      (variant === 'soft' || variant === 'solid') && {
        '&[data-shrink="false"]': { color: neutral[300] },
      }),
    '&.MuiInputLabel-shrink': {
      // On the border line, or above the fill (clear of the 3px focus ring) for solid.
      transform:
        variant === 'solid'
          ? `translate(${padX}px, calc(-${HALF_LINE} * ${2 * labelScale} - 3px)) scale(${labelScale})`
          : `translate(${padX}px, calc(-${HALF_LINE} * ${labelScale})) scale(${labelScale})`,
    },
    '&.Mui-focused': { color: isDark ? scale.light : scale.main },
    '&.Mui-error': { color: danger.main },
    '&.Mui-disabled': { color: text.disabled },
  };

  const helperText = {
    fontSize: typography.fontSize.xs,
    margin: `${sizing.spacing[1]} ${padX}px 0`,
  };

  return { root, label, helperText };
}
