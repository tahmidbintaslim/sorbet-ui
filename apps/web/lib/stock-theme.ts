// Material UI's default theme, both schemes as CSS variables, for the before/after
// comparisons. Its own variable prefix keeps it apart from the site theme; the scheme
// follows the page's data-mode like everything else, so the static HTML is right.
import { createTheme } from '@mui/material/styles';
import { createSorbetTheme } from '@sorbet-ui/theme';
import { COLOR_SCHEME_ATTRIBUTE } from './site';

export const STOCK_MUI_THEME = createTheme({
  cssVariables: { colorSchemeSelector: COLOR_SCHEME_ATTRIBUTE, cssVarPrefix: 'stock' },
  colorSchemes: { light: true, dark: true },
});

/** The published Sorbet theme as shipped (no site fonts), both schemes, own prefix. */
export const PUBLISHED_SORBET_THEME = createSorbetTheme({ colorSchemeSelector: COLOR_SCHEME_ATTRIBUTE, cssVarPrefix: 'published' });
