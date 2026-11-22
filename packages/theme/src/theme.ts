import { createTheme, ThemeOptions } from '@mui/material/styles';
import {
  colorScaleForMode,
  radiusScale,
  sorbetPalette,
  type SemanticColor,
} from '@sorbet-ui/tokens';
import { sorbetComponents } from './components';

// MUI palette entries come from the same AA-tested token scales the Sorbet components
// use (colorScaleForMode), so stock MUI Buttons, Chips and links get the same contrast
// guarantees. MUI's `secondary` maps to Sorbet's neutral scale; `error` to danger.
const PALETTE_KEYS: Record<
  'primary' | 'secondary' | 'success' | 'warning' | 'error' | 'info',
  SemanticColor
> = {
  primary: 'primary',
  secondary: 'neutral',
  success: 'success',
  warning: 'warning',
  error: 'danger',
  info: 'info',
};

function semanticPalette(isDark: boolean) {
  return Object.fromEntries(
    Object.entries(PALETTE_KEYS).map(([key, color]) => {
      const scale = colorScaleForMode(color, isDark);
      return [
        key,
        {
          main: scale.main,
          dark: scale.dark,
          light: scale.light,
          contrastText: scale.contrastText,
        },
      ];
    })
  ) as Record<
    keyof typeof PALETTE_KEYS,
    { main: string; dark: string; light: string; contrastText: string }
  >;
}

// One palette per scheme, shared by the classic themes and the CSS-variables theme.
// The light-theme `main` shades are too dark to read as text on dark surfaces (MUI
// uses `main` for outlined and text buttons, links and focused labels), so dark
// mode uses the lighter 500 shades.
const lightPalette = {
  ...semanticPalette(false),
  background: { default: '#ffffff', paper: '#ffffff' },
  text: {
    primary: sorbetPalette.neutral[900],
    // gray-600: 7.6:1 on white and 6.7:1+ on the soft color tints (gray-500 dips below 4.5:1 there).
    secondary: sorbetPalette.neutral[600],
  },
};

const darkPalette = {
  mode: 'dark' as const,
  ...semanticPalette(true),
  background: { default: sorbetPalette.neutral[900], paper: sorbetPalette.neutral[800] },
  text: { primary: sorbetPalette.neutral[50], secondary: sorbetPalette.neutral[400] },
};

const themeOptions: ThemeOptions = {
  palette: lightPalette,
  shape: {
    borderRadius: radiusScale.md,
  },
  typography: {
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", "Helvetica Neue", sans-serif',
    button: { textTransform: 'none', fontWeight: 600 },
  },
  // Restyle stock @mui/material components, so an existing MUI app changes look
  // by wrapping it in this theme, with no other code changes.
  components: sorbetComponents,
};

/** Classic light theme: one scheme, colors resolved in JavaScript. */
export const lightTheme = createTheme(themeOptions);

/** Classic dark theme: one scheme, colors resolved in JavaScript. */
export const darkTheme = createTheme({ ...themeOptions, palette: darkPalette });

export interface SorbetThemeOptions {
  /**
   * How the dark scheme is selected, as MUI's `cssVariables.colorSchemeSelector`:
   * `'class'` (`.dark` / `.light` on an ancestor, the default), `'data'`
   * (`[data-dark]`), `'data-<name>'` (`[data-<name>="dark"]`), `'media'`
   * (follow the OS only) or a custom selector such as `'.theme-%s'`.
   */
  colorSchemeSelector?: string;
  /** Prefix of the generated CSS variables (default `mui`). */
  cssVarPrefix?: string;
  /** Extra theme options merged on top, as the second argument of `createTheme`. */
  overrides?: ThemeOptions;
}

/**
 * Light and dark in one theme, as CSS variables. Server-rendered and static HTML is
 * right in both schemes from the first paint, switching schemes is a class or
 * attribute change (no React re-render), and a subtree can force a scheme. Sorbet
 * components resolve their colors per scheme with `light-dark()` (see scheme.ts).
 */
export function createSorbetTheme({
  colorSchemeSelector = 'class',
  cssVarPrefix,
  overrides,
}: SorbetThemeOptions = {}) {
  const { palette: _palette, ...shared } = themeOptions;
  // Overrides are merged into the options before the theme is created, so MUI derives
  // everything from the final palettes: the CSS variables, and the channel values
  // (mainChannel etc.) it uses for translucent tints. Passing them to createTheme as a
  // second argument would merge them afterwards and leave those stale.
  return createTheme(
    mergeOptions(
      {
        ...shared,
        cssVariables: { colorSchemeSelector, ...(cssVarPrefix ? { cssVarPrefix } : {}) },
        colorSchemes: { light: { palette: lightPalette }, dark: { palette: darkPalette } },
      },
      overrides ?? {}
    ) as ThemeOptions
  );
}

const isPlainObject = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' &&
  v !== null &&
  !Array.isArray(v) &&
  Object.getPrototypeOf(v) === Object.prototype;

/** Deep merge of plain objects; anything else in `extra` replaces the base value. */
function mergeOptions(base: object, extra: object): Record<string, unknown> {
  const out: Record<string, unknown> = { ...(base as Record<string, unknown>) };
  for (const [key, value] of Object.entries(extra)) {
    const current = out[key];
    out[key] =
      isPlainObject(current) && isPlainObject(value) ? mergeOptions(current, value) : value;
  }
  return out;
}

/** `createSorbetTheme()` with the defaults: the `.dark` class selects the dark scheme. */
export const sorbetTheme = createSorbetTheme();

export { createTheme };
