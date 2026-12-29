// The library's `styled`: MUI's, with every style callback made color-scheme-aware.
//
// Components pick colors from `theme.palette.mode` inside their style callbacks. With a
// classic light or dark theme that is unchanged; with a CSS-variables theme
// (`createSorbetTheme`) each callback is resolved for both schemes and merged, so the
// rendered styles are right in light and dark without a re-render (see
// @sorbet-ui/theme scheme.ts). Components import `styled` from here, not from MUI.
import { styled as muiStyled } from '@mui/material/styles';
import { schemeStyles } from '@sorbet-ui/theme';

const wrap = (style: unknown) =>
  typeof style === 'function' ? schemeStyles(style as Parameters<typeof schemeStyles>[0]) : style;

export const styled = ((
  tag: Parameters<typeof muiStyled>[0],
  options?: Parameters<typeof muiStyled>[1]
) => {
  const create = muiStyled(tag, options) as unknown as (...styles: unknown[]) => unknown;
  return (...styles: unknown[]) => create(...styles.map(wrap));
}) as typeof muiStyled;

type StyleObject = Record<string, unknown>;

const isStyleObject = (value: unknown): value is StyleObject =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

/**
 * Merges style objects slot by slot, later ones winning. Spreading them instead would
 * let a variant's `'& .slot'` rule drop everything the base styles set on that slot.
 */
export function mergeStyles(...styles: StyleObject[]): any {
  const out: StyleObject = {};
  for (const style of styles) {
    for (const [key, value] of Object.entries(style)) {
      const current = out[key];
      out[key] =
        isStyleObject(current) && isStyleObject(value) ? mergeStyles(current, value) : value;
    }
  }
  return out;
}
