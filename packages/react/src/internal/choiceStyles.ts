import type { SorbetVariant } from '@sorbet-ui/core';
import { colors, type ColorScale } from '@sorbet-ui/tokens';

/**
 * The box of a checkbox or the ring of a radio. An unchecked one is only visible by
 * its border, so the border is neutral 500: 3:1 or more on every light and dark
 * surface (WCAG 1.4.11).
 */
export function choiceStyles(
  variant: SorbetVariant,
  scale: ColorScale,
  isDark: boolean,
  active: boolean
) {
  const { neutral } = colors.semantic;
  const fill = {
    solid: active ? scale.main : isDark ? neutral[700] : neutral[200],
    soft: active ? scale.alpha20 : isDark ? neutral[800] : neutral[100],
    outlined: 'transparent',
    ghost: active ? scale.alpha12 : 'transparent',
    plain: 'transparent',
  }[variant];
  const width = variant === 'ghost' || variant === 'plain' ? 1 : 2;

  return {
    boxSizing: 'border-box' as const,
    backgroundColor: fill,
    border: `${width}px solid ${active ? scale.main : neutral[500]}`,
    // The mark is drawn in currentColor.
    color: variant === 'solid' ? scale.contrastText : scale.main,
  };
}
