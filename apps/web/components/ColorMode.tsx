'use client';
// Color mode on CSS variables. One theme holds both schemes, so the static HTML is
// right in light and dark from the first paint; the scheme is the `data-mode`
// attribute on <html>, set before paint by InitColorSchemeScript (app/layout.tsx) and
// kept by MUI's ThemeProvider, which follows the OS until the visitor picks a mode,
// remembers the pick, and syncs it across tabs. Switching is an attribute change,
// with no React re-render of the page's styles.
import * as React from 'react';
import { CssBaseline, ThemeProvider, useColorScheme } from '@mui/material';
import { createSorbetTheme } from '@sorbet-ui/theme';
import { backgrounds } from '@sorbet-ui/tokens';
import { MotionConfig } from 'motion/react';
import { COLOR_MODE_KEY, COLOR_SCHEME_ATTRIBUTE } from '@/lib/site';
import { switchTheme } from '@/lib/theme-switch';

// The site self-hosts Inter and JetBrains Mono through next/font (see app/layout.tsx),
// exposed as CSS variables; layer them over the published theme.
const FONT = 'var(--font-sans), -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';

export const SITE_THEME = createSorbetTheme({
  colorSchemeSelector: COLOR_SCHEME_ATTRIBUTE,
  overrides: {
    // The site's dark page is the dark background token (slate 900), a shade deeper
    // than the published theme's default; callout and link contrast is checked on it.
    colorSchemes: { dark: { palette: { background: { default: backgrounds.dark.default } } } },
    typography: { fontFamily: FONT },
    components: {
      MuiButton: { styleOverrides: { root: { textTransform: 'none' } } },
      MuiToggleButton: { styleOverrides: { root: { textTransform: 'none' } } },
    },
  },
});

export type Mode = 'light' | 'dark';

/**
 * The current mode for code that needs it in JavaScript (labels, a preview's own
 * toggle). Styles never need it: they follow the attribute. Before hydration this
 * is 'light'; anything visible that depends on the mode should be drawn with CSS.
 */
export function useColorMode(): { mode: Mode; toggle: () => void } {
  const { mode, systemMode, setMode } = useColorScheme();
  const resolved: Mode = (mode === 'system' ? systemMode : mode) ?? 'light';
  const toggle = React.useCallback(() => {
    const next: Mode = resolved === 'light' ? 'dark' : 'light';
    // Set the attribute in the same frame as the state, so the whole page switches
    // at once (see lib/theme-switch.ts); MUI stores the choice.
    switchTheme(() => {
      document.documentElement.setAttribute(COLOR_SCHEME_ATTRIBUTE, next);
      setMode(next);
    });
  }, [resolved, setMode]);
  return { mode: resolved, toggle };
}

export default function ColorModeProvider({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider theme={SITE_THEME} defaultMode="system" modeStorageKey={COLOR_MODE_KEY} disableTransitionOnChange>
      <CssBaseline enableColorScheme />
      <MotionConfig reducedMotion="user">{children}</MotionConfig>
    </ThemeProvider>
  );
}
