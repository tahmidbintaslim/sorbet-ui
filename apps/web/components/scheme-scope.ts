// A scoped corner of the site theme, for template previews and the live showcase.
//
// The site theme is CSS variables with both schemes (ColorMode.tsx). A preview does
// not get a theme of its own; it narrows the site theme:
// - its scheme follows the page, or is forced with `data-mode` on its box (the theme's
//   scheme selector works on any element, and sets `color-scheme` there too);
// - its accent is the site theme's `primary` variables overridden on the box, for
//   both schemes, so stock MUI parts follow the flavor;
// - dialogs and drawers mount inside the box (it is their containing block, so they
//   stay in the frame); menus, select lists and tooltips stay in <body>, positioned as
//   usual, and carry the box's forced scheme as their own `data-mode`.
// Everything is CSS, so the static HTML is right before hydration.
import type { Theme } from '@mui/material/styles';
import { createSorbetTheme } from '@sorbet-ui/theme';
import { colorScaleForMode, type SemanticColor } from '@sorbet-ui/tokens';
import { COLOR_SCHEME_ATTRIBUTE } from '@/lib/site';

export type SchemeMode = 'light' | 'dark';

type Primary = Record<string, string>;
type Schemes = Record<SchemeMode, { palette: { primary: Primary } & Record<string, unknown> } & Record<string, unknown>>;

// The site theme's primary, recomputed for a flavor: MUI fills in the channel values
// the CSS variables need (mainChannel etc.).
const flavorCache = new Map<SemanticColor, Record<SchemeMode, Primary>>();
function flavorPrimary(flavor: SemanticColor): Record<SchemeMode, Primary> {
  let p = flavorCache.get(flavor);
  if (!p) {
    const pick = (dark: boolean) => {
      const s = colorScaleForMode(flavor, dark);
      return { main: s.main, light: s.light, dark: s.dark, contrastText: s.contrastText };
    };
    const t = createSorbetTheme({
      colorSchemeSelector: COLOR_SCHEME_ATTRIBUTE,
      overrides: { colorSchemes: { light: { palette: { primary: pick(false) } }, dark: { palette: { primary: pick(true) } } } },
    }) as unknown as { colorSchemes: Schemes };
    p = { light: t.colorSchemes.light.palette.primary, dark: t.colorSchemes.dark.palette.primary };
    flavorCache.set(flavor, p);
  }
  return p;
}

const sel = (mode: SchemeMode) => `[${COLOR_SCHEME_ATTRIBUTE}="${mode}"]`;

/**
 * sx for the preview box: the flavor's primary as CSS variables, per scheme. A box
 * with its own `data-mode` uses that scheme; one without follows the page.
 */
export function flavorVarsSx(flavor: SemanticColor | undefined) {
  if (!flavor) return {};
  const p = flavorPrimary(flavor);
  const vars = (primary: Primary) =>
    Object.fromEntries(
      Object.entries(primary)
        .filter(([, v]) => typeof v === 'string')
        .map(([k, v]) => [`--mui-palette-primary-${k}`, v]),
    );
  return {
    ...vars(p.light),
    [`&${sel('dark')}, *:where(${sel('dark')}) &:not([${COLOR_SCHEME_ATTRIBUTE}])`]: vars(p.dark),
  };
}

/**
 * The nested theme for a preview: the site theme with overlays mounted in `host`,
 * an optional corner radius and the flavor's primary in both schemes (for code that
 * reads `theme.palette` per scheme, see schemeSx).
 */
export function scopedTheme({
  host,
  radius,
  flavor,
  mode,
}: {
  host: HTMLElement | null;
  radius?: number;
  flavor?: SemanticColor;
  /** The box's forced scheme, if any: given to overlays that render outside it. */
  mode?: SchemeMode;
}) {
  return (outer: Theme): Theme => {
    const o = outer as Theme & { colorSchemes?: Schemes };
    const container = host ?? undefined;
    const defaults = (name: 'MuiModal' | 'MuiPopover' | 'MuiMenu' | 'MuiPopper', extra: Record<string, unknown>) => ({
      ...outer.components?.[name],
      defaultProps: { ...outer.components?.[name]?.defaultProps, ...extra },
    });
    // Anchored overlays position themselves in viewport coordinates, so they stay in
    // <body>; the forced scheme goes with them as an attribute.
    const scheme = mode ? { [COLOR_SCHEME_ATTRIBUTE]: mode } : {};
    const components = {
      ...outer.components,
      MuiModal: defaults('MuiModal', { container }),
      // Popover and Menu are Modals too: keep them out of the box, unlike dialogs.
      MuiPopover: defaults('MuiPopover', { container: () => document.body, ...scheme }),
      MuiMenu: defaults('MuiMenu', { ...scheme }),
      MuiPopper: defaults('MuiPopper', { ...scheme }),
    };
    let colorSchemes = o.colorSchemes;
    let palette = outer.palette;
    if (flavor && colorSchemes) {
      const p = flavorPrimary(flavor);
      colorSchemes = {
        light: { ...colorSchemes.light, palette: { ...colorSchemes.light.palette, primary: p.light } },
        dark: { ...colorSchemes.dark, palette: { ...colorSchemes.dark.palette, primary: p.dark } },
      };
      palette = { ...palette, primary: { ...palette.primary, ...p.light } } as Theme['palette'];
    }
    return {
      ...outer,
      palette,
      ...(colorSchemes && { colorSchemes }),
      ...(radius !== undefined && { shape: { ...outer.shape, borderRadius: radius } }),
      components,
    } as Theme;
  };
}

/**
 * sx for the preview box's corner radius. With CSS variables, MUI components read
 * `--mui-shape-borderRadius` rather than `theme.shape`, so set both.
 */
export const radiusVarsSx = (radius: number | undefined) =>
  radius === undefined ? {} : { '--mui-shape-borderRadius': `${radius}px` };

/** Attributes for a preview box: force a scheme, or none to follow the page. */
export const schemeAttr = (mode: SchemeMode | undefined) => (mode ? { [COLOR_SCHEME_ATTRIBUTE]: mode } : {});
