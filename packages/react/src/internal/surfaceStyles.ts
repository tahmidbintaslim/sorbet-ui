import type { SorbetColor, SorbetVariant } from '@sorbet-ui/core';
import { colors, colorScaleForMode } from '@sorbet-ui/tokens';

/** Background and border shared by the empty state, the drop zone and the code cells. */
export function surfaceStyles(
  variant: SorbetVariant,
  color: SorbetColor,
  isDark: boolean,
  borderStyle: 'solid' | 'dashed' = 'solid'
) {
  const scale = colorScaleForMode(color, isDark);
  const { neutral } = colors.semantic;
  const line = isDark ? neutral[600] : neutral[300];
  return {
    solid: { backgroundColor: scale.alpha12, border: '2px solid transparent' },
    soft: {
      backgroundColor: isDark ? neutral[800] : neutral[50],
      border: `2px ${borderStyle} ${isDark ? neutral[700] : neutral[200]}`,
    },
    outlined: { backgroundColor: 'transparent', border: `2px ${borderStyle} ${line}` },
    ghost: { backgroundColor: 'transparent', border: '2px solid transparent' },
    plain: {
      backgroundColor: 'transparent',
      border: '0 solid transparent',
      borderBottom: `2px ${borderStyle} ${line}`,
      borderRadius: 0,
    },
  }[variant];
}

export const REDUCED_MOTION = '@media (prefers-reduced-motion: reduce)';
