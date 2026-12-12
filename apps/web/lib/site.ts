// Site-wide constants and navigation.
export const SITE = {
  name: 'Sorbet UI',
  tagline: 'Make Material UI look modern, no rewrite',
  description:
    'A theme and component layer for Material UI v7 and v9. Wrap your app in one ThemeProvider and your existing MUI screens restyle, in light and dark.',
  github: 'https://github.com/tahmidbintaslim/sorbet-ui',
  storybook: 'https://sorbet-ui.vercel.app',
  npm: 'https://www.npmjs.com/package/@sorbet-ui/react',
} as const;

// GitHub issue forms on the default branch in .github/ISSUE_TEMPLATE.
export const ISSUE_FORM_LINKS = {
  bug: `${SITE.github}/issues/new?template=bug_report.yml`,
  feature: `${SITE.github}/issues/new?template=feature_request.yml`,
  question: `${SITE.github}/issues/new?template=question.yml`,
} as const;

// Stripe Payment Links for funding the project (stripe.com Payment Links, no code on our side).
// Leave a link empty to hide its button: /sponsor then shows only the free ways to help.
export const SPONSOR_LINKS: { oneTime: string; monthly: string } = {
  oneTime: '',
  monthly: '',
};

// localStorage key for the visitor's color mode (read before paint in app/layout.tsx).
export const COLOR_MODE_KEY = 'sorbet-color-mode';
/** The <html> attribute that selects the color scheme (CSS variables theme). */
export const COLOR_SCHEME_ATTRIBUTE = 'data-mode';

export const VARIANTS = ['solid', 'soft', 'outlined', 'ghost', 'plain'] as const;
export const COLORS = [
  'primary',
  'secondary',
  'success',
  'warning',
  'danger',
  'info',
  'neutral',
] as const;
export const SIZES = ['xs', 'sm', 'md', 'lg', 'xl'] as const;

export type Variant = (typeof VARIANTS)[number];
export type Color = (typeof COLORS)[number];
export type Size = (typeof SIZES)[number];
