import CssBaseline from '@mui/material/CssBaseline';
import { ThemeProvider } from '@mui/material/styles';
import { createSorbetTheme, darkTheme, lightTheme } from '@sorbet-ui/theme';
import type { Preview } from 'storybook/react';
import { INITIAL_VIEWPORTS } from 'storybook/viewport';

// Custom Sorbet UI viewports for specific breakpoints
const sorbetUIViewports = {
  xs: {
    name: 'Extra Small (XS)',
    styles: {
      width: '320px',
      height: '568px',
    },
    type: 'mobile',
  },
  sm: {
    name: 'Small (SM)',
    styles: {
      width: '600px',
      height: '800px',
    },
    type: 'tablet',
  },
  md: {
    name: 'Medium (MD)',
    styles: {
      width: '900px',
      height: '1200px',
    },
    type: 'tablet',
  },
  lg: {
    name: 'Large (LG)',
    styles: {
      width: '1200px',
      height: '800px',
    },
    type: 'desktop',
  },
  xl: {
    name: 'Extra Large (XL)',
    styles: {
      width: '1536px',
      height: '900px',
    },
    type: 'desktop',
  },
};

// Stories render with the classic themes (one scheme, colors resolved in JavaScript) or
// the CSS-variables theme (both schemes in one stylesheet). The test runs can pick
// either, in light or dark, with STORYBOOK_THEME_ENGINE and STORYBOOK_SCHEME, so CI
// checks every story with axe in all four combinations.
const env = (import.meta as unknown as { env?: Record<string, string | undefined> }).env ?? {};
const DEFAULT_ENGINE = env.STORYBOOK_THEME_ENGINE === 'css-variables' ? 'css-variables' : 'classic';
const DEFAULT_SCHEME = env.STORYBOOK_SCHEME === 'dark' ? 'dark' : 'light';
const cssVarsTheme = createSorbetTheme({ colorSchemeSelector: 'data-mode' });

const preview: Preview = {
  globalTypes: {
    themeEngine: {
      description: 'Theme engine',
      toolbar: {
        title: 'Theme',
        icon: 'paintbrush',
        items: [
          { value: 'classic', title: 'Classic (lightTheme / darkTheme)' },
          { value: 'css-variables', title: 'CSS variables (createSorbetTheme)' },
        ],
        dynamicTitle: true,
      },
    },
    scheme: {
      description: 'Color scheme',
      toolbar: {
        title: 'Scheme',
        icon: 'mirror',
        items: [
          { value: 'light', title: 'Light' },
          { value: 'dark', title: 'Dark' },
        ],
        dynamicTitle: true,
      },
    },
  },
  parameters: {
    // axe runs on every story; any WCAG A/AA violation fails Storybook Tests and Chromatic.
    a11y: { test: 'error' },
    actions: { argTypesRegex: '^on[A-Z].*' },
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
    viewport: {
      viewports: {
        ...INITIAL_VIEWPORTS,
        ...sorbetUIViewports,
      },
    },
    options: {
      storySort: {
        order: [
          'Atoms',
          ['Button', 'TextField', 'Checkbox', 'Radio', 'Select', 'Switch'],
          'Molecules',
          'Organisms',
          'Pages',
          '*',
          'Documentation',
        ],
        method: 'alphabetical',
        locales: 'en-US',
      },
    },
  },
  initialGlobals: {
    themeEngine: DEFAULT_ENGINE,
    scheme: DEFAULT_SCHEME,
    viewport: {
      value: 'iphone12',
    },
  },
  decorators: [
    (Story, context) => {
      // Dark when the Scheme toolbar says so, or the backgrounds addon is on dark.
      const backgroundValue = context.globals?.backgrounds?.value;
      const isDarkMode =
        context.globals?.scheme === 'dark' || backgroundValue === 'dark' || backgroundValue === '#333333';

      if (context.globals?.themeEngine === 'css-variables') {
        // One theme for both schemes; the scheme is the data-mode attribute on <html>,
        // so portals (menus, dialogs, tooltips) get it too. No storage between stories.
        const mode = isDarkMode ? 'dark' : 'light';
        return (
          <ThemeProvider key={mode} theme={cssVarsTheme} defaultMode={mode} storageManager={null}>
            <CssBaseline />
            <Story />
          </ThemeProvider>
        );
      }

      return (
        <ThemeProvider theme={isDarkMode ? darkTheme : lightTheme}>
          <CssBaseline />
          <Story />
        </ThemeProvider>
      );
    },
  ],
};

export default preview;
