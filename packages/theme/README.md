# @sorbet-ui/theme

Light and dark Material UI v7 or v9 themes built from the Sorbet UI design tokens. Use them with any MUI app, with or without `@sorbet-ui/react`: stock `@mui/material` components (buttons, inputs, cards, chips, tabs, tables, dialogs) restyle with no code changes.

```bash
npm i @sorbet-ui/theme @mui/material @emotion/react @emotion/styled
```

```tsx
import { ThemeProvider, CssBaseline } from '@mui/material';
import { lightTheme, darkTheme } from '@sorbet-ui/theme';

<ThemeProvider theme={prefersDark ? darkTheme : lightTheme}>
  <CssBaseline />
  <App />
</ThemeProvider>;
```

### Light and dark in one theme (CSS variables)

For server rendering and static sites, use one theme with both schemes as CSS variables. The HTML is right in either scheme from the first paint, and switching is a class change, with no re-render:

```tsx
import { ThemeProvider, CssBaseline } from '@mui/material';
import InitColorSchemeScript from '@mui/material/InitColorSchemeScript';
import { sorbetTheme } from '@sorbet-ui/theme'; // createSorbetTheme({ colorSchemeSelector }) to choose the selector

// In <body>, before the app: marks <html class="dark"> from the saved choice or the OS.
<InitColorSchemeScript attribute="class" />

<ThemeProvider theme={sorbetTheme} defaultMode="system">
  <CssBaseline enableColorScheme />
  <App />
</ThemeProvider>;
```

Switch with MUI's `useColorScheme().setMode('dark' | 'light' | 'system')`. Sorbet components resolve their colors in both schemes (as `light-dark()`); wrap your own style callbacks that read `theme.palette` in `schemeSx` / `schemeStyles` to do the same.

Extend a theme with MUI's `createTheme(lightTheme, { ... })`. Importing the package also adds the Sorbet variants (`soft`, `ghost`, `plain`, ...) to MUI's TypeScript types.

Docs: https://sorbetui.tahmid.space/docs/theming · Source: https://github.com/tahmidbintaslim/sorbet-ui · MIT licensed.
