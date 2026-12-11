// Color-scheme-aware styles that work with and without MUI CSS theme variables.
//
// Sorbet components pick colors in JavaScript (light and dark token scales differ in
// more than the palette), so a style callback reads `theme.palette.mode`. With a
// classic theme (`lightTheme` / `darkTheme`) that is all it needs. With a CSS-variables
// theme (`createSorbetTheme`), the same rendered HTML has to be right in both schemes,
// so `schemeStyles` runs the callback once per scheme and merges the two results:
//
// - equal values are kept as they are;
// - values that differ only in their colors become `light-dark(light, dark)`, which
//   the browser resolves from the element's `color-scheme` (MUI sets it per scheme).
//   One rule, same specificity, so a user's `sx` still overrides it;
// - anything else is written for light, with the dark value under MUI's scheme
//   selector (`*:where([data-mode="dark"]) &`, zero added specificity).
import type { CSSObject, SxProps } from '@mui/material/styles';
import type { Theme } from '@mui/material/styles';

type Mode = 'light' | 'dark';
type AnyStyles = Record<string, unknown>;

// Colors inside a CSS value: hex, rgb/rgba, hsl/hsla, and the few keywords Sorbet uses.
const COLOR =
  /#[0-9a-fA-F]{3,8}\b|rgba?\([^)]*\)|hsla?\([^)]*\)|\b(?:transparent|white|black|currentColor)\b/g;

const isPlainObject = (v: unknown): v is AnyStyles =>
  typeof v === 'object' && v !== null && !Array.isArray(v);

/** True when `theme` is a CSS-variables theme with both color schemes. */
export function hasColorSchemes(theme: Theme): boolean {
  const t = theme as Theme & { vars?: unknown; colorSchemes?: Partial<Record<Mode, unknown>> };
  return !!t.vars && !!t.colorSchemes?.light && !!t.colorSchemes?.dark;
}

// The theme as one scheme sees it: that scheme's raw palette, no CSS variables, so
// the callback computes plain values exactly as it would with a classic theme.
const schemeThemes = new WeakMap<object, Record<Mode, Theme>>();
function themeFor(theme: Theme, mode: Mode): Theme {
  let pair = schemeThemes.get(theme);
  if (!pair) {
    const schemes = (theme as unknown as { colorSchemes: Record<Mode, AnyStyles> }).colorSchemes;
    const make = (m: Mode) => ({ ...theme, ...schemes[m], vars: undefined }) as unknown as Theme;
    pair = { light: make('light'), dark: make('dark') };
    schemeThemes.set(theme, pair);
  }
  return pair[mode];
}

/** `light-dark()` for two values that differ only in their colors, else null. */
export function mergeColorValue(light: string, dark: string): string | null {
  const lightColors = light.match(COLOR) ?? [];
  const darkColors = dark.match(COLOR) ?? [];
  if (!lightColors.length || lightColors.length !== darkColors.length) return null;
  const lightRest = light.split(COLOR);
  const darkRest = dark.split(COLOR);
  if (lightRest.join('\u0000') !== darkRest.join('\u0000')) return null;
  let out = lightRest[0];
  lightColors.forEach((c, i) => {
    out += (c === darkColors[i] ? c : `light-dark(${c}, ${darkColors[i]})`) + lightRest[i + 1];
  });
  return out;
}

/**
 * Merge the light and dark results of one style callback into styles valid for both.
 * `darkSelector` is where values that cannot use `light-dark()` go (MUI's
 * `theme.applyStyles('dark', ...)` key).
 */
export function mergeSchemes(light: AnyStyles, dark: AnyStyles, darkSelector: string): AnyStyles {
  const out: AnyStyles = {};
  const darkOnly: AnyStyles = {};
  const keys = new Set([...Object.keys(light), ...Object.keys(dark)]);
  for (const key of keys) {
    const l = light[key];
    const d = dark[key];
    if (l === d) {
      if (l !== undefined) out[key] = l;
    } else if (isPlainObject(l) && isPlainObject(d)) {
      out[key] = mergeSchemes(l, d, darkSelector);
    } else if (typeof l === 'string' && typeof d === 'string' && mergeColorValue(l, d) !== null) {
      out[key] = mergeColorValue(l, d);
    } else {
      // Not expressible as light-dark(): light value here, dark value under the
      // scheme selector. A value set in only one scheme is unset in the other.
      if (isPlainObject(l) || isPlainObject(d)) {
        out[key] = mergeSchemes(isPlainObject(l) ? l : {}, isPlainObject(d) ? d : {}, darkSelector);
        continue;
      }
      if (l !== undefined && l !== false && l !== null) out[key] = l;
      darkOnly[key] = d === undefined || d === false || d === null ? 'unset' : d;
    }
  }
  if (Object.keys(darkOnly).length) {
    const existing = isPlainObject(out[darkSelector]) ? (out[darkSelector] as AnyStyles) : {};
    out[darkSelector] = { ...existing, ...darkOnly };
  }
  return out;
}

function darkSelectorOf(theme: Theme): string {
  const applied = theme.applyStyles('dark', {} as never) as unknown as AnyStyles;
  return Object.keys(applied)[0] ?? '*:where(.dark) &';
}

/**
 * Wrap a `styled()` / `styleOverrides` callback so it is right in both color schemes
 * with a CSS-variables theme, and unchanged with a classic light or dark theme.
 */
export function schemeStyles<P extends { theme: Theme }>(
  fn: (props: P) => CSSObject | AnyStyles
): (props: P) => CSSObject {
  return (props: P) => {
    const { theme } = props;
    if (!hasColorSchemes(theme)) return fn(props) as CSSObject;
    const light = fn({ ...props, theme: themeFor(theme, 'light') }) as AnyStyles;
    const dark = fn({ ...props, theme: themeFor(theme, 'dark') }) as AnyStyles;
    return mergeSchemes(light, dark, darkSelectorOf(theme)) as CSSObject;
  };
}

// sx lets a single property be a function of the theme (`bgcolor: (t) => ...`).
// Resolve those with the scheme's theme too, before the schemes are merged.
function resolveThemeFns(styles: AnyStyles, theme: Theme): AnyStyles {
  const out: AnyStyles = {};
  for (const [key, value] of Object.entries(styles)) {
    if (typeof value === 'function') out[key] = (value as (t: Theme) => unknown)(theme);
    else if (isPlainObject(value)) out[key] = resolveThemeFns(value, theme);
    else out[key] = value;
  }
  return out;
}

/**
 * The same for `sx`: `sx={schemeSx((theme) => ({ ... }))}`, or an object whose
 * properties are theme functions: `sx={schemeSx({ bgcolor: (t) => ... })}`.
 */
/** sx-style object whose values may be functions of the theme, at any depth. */
export interface ThemedStyles {
  [key: string]: ThemedValue;
}
type ThemedValue =
  | string
  | number
  | boolean
  | null
  | undefined
  | ThemedStyles
  | ((theme: Theme) => string | number | undefined | null);

/** The function form of MUI's `sx` prop, so a schemeSx result fits any `sx`. */
export type SchemeSx = Extract<SxProps<Theme>, (theme: Theme) => unknown>;

export function schemeSx(fn: ((theme: Theme) => CSSObject | AnyStyles) | ThemedStyles): SchemeSx {
  const wrapped = schemeStyles(({ theme }: { theme: Theme }) =>
    resolveThemeFns((typeof fn === 'function' ? fn(theme) : fn) as unknown as AnyStyles, theme)
  );
  // Emotion's CSSObject and MUI's sx object type differ only in csstype details
  // (readonly arrays); the runtime value is the same style object.
  return ((theme: Theme) => wrapped({ theme })) as unknown as SchemeSx;
}

/**
 * One color for both schemes: `light-dark(light, dark)` with a CSS-variables theme,
 * else the value for the theme's mode. For values outside a style callback (an SVG
 * `fill`, a canvas color passed as a prop).
 */
export function schemeColor(theme: Theme, light: string, dark: string): string {
  if (hasColorSchemes(theme))
    return light === dark ? light : (mergeColorValue(light, dark) ?? light);
  return theme.palette.mode === 'dark' ? dark : light;
}
