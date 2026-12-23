# Sorbet UI

React components built on Material UI v7 or v9, with one `variant`, `color` and `size` API across 30 components, plus design tokens and light and dark themes.

[![npm](https://img.shields.io/npm/v/@sorbet-ui/react?label=%40sorbet-ui%2Freact&color=cb3837&logo=npm)](https://www.npmjs.com/package/@sorbet-ui/react)
[![npm downloads](https://img.shields.io/npm/dm/@sorbet-ui/react?color=cb3837)](https://www.npmjs.com/package/@sorbet-ui/react)
[![CI](https://github.com/tahmidbintaslim/sorbet-ui/actions/workflows/test.yml/badge.svg?branch=main)](https://github.com/tahmidbintaslim/sorbet-ui/actions/workflows/test.yml)
[![Website](https://img.shields.io/badge/docs-sorbet.tahmid.space-ec4899)](https://sorbet.tahmid.space)
[![Storybook](https://img.shields.io/badge/Storybook-live-FF4785?logo=storybook&logoColor=white)](https://sorbet-ui.vercel.app)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

**Website: [sorbet.tahmid.space](https://sorbet.tahmid.space)**. Docs, live playgrounds, 54 copy-paste blocks, free templates and a demo app.
**Storybook: [sorbet-ui.vercel.app](https://sorbet-ui.vercel.app)**. Every component with live controls, 425 stories in all.
**Figma: [Sorbet UI design system](https://www.figma.com/design/JdYLF3RT16hzJxiSuRr6Ql/Sorbet-UI-%E2%80%94-Design-System)**. Tokens, light and dark modes, every component and the homepage.
**Handover: [HANDOVER.md](HANDOVER.md)**. Where everything lives, how to release, and open items.

Both deploy from `main` on Vercel.

**Status: 0.1.x is on npm.** It is an early release, so APIs may still change in 0.x minor versions; [CHANGELOG.md](CHANGELOG.md) lists every change.

![Button in all 7 colors and 7 variants, light theme on the left and dark theme on the right](docs/images/buttons-light-dark.png)

---

## Contents

- [What it is](#what-it-is)
- [Features](#features)
- [Screenshots](#screenshots)
- [Packages](#packages)
- [Install](#install)
- [Usage](#usage)
- [Components](#components)
- [Accessibility](#accessibility)
- [Tech stack](#tech-stack)
- [Architecture](#architecture)
- [Getting started](#getting-started)
- [Use with AI tools](#use-with-ai-tools)
- [Tests](#tests)
- [Deployment](#deployment)
- [Project structure](#project-structure)
- [Known gaps and next steps](#known-gaps-and-next-steps)
- [Contributing](#contributing)
- [License](#license)

## What it is

Sorbet UI wraps Material UI (MUI) v7 or v9 components with Emotion `styled()` and gives them a shared set of props:

| Prop      | Values                                                                         |
| --------- | ------------------------------------------------------------------------------ |
| `variant` | `solid`, `soft`, `outlined`, `ghost`, `plain` (Button also has `dash`, `link`) |
| `color`   | `primary`, `secondary`, `success`, `warning`, `danger`, `info`, `neutral`      |
| `size`    | `xs`, `sm`, `md`, `lg`, `xl`                                                   |

Each component still takes the props of the MUI component it wraps, except the ones Sorbet UI replaces, so the `sx` prop and your MUI theme keep working.

Sorbet UI is a good fit if you already use Material UI and MUI X and want soft, ghost and plain styles with one prop API. If you are not on MUI, a library built for your stack will serve you better.

## Features

- 30 components, from Button and TextField to Table, DatePicker and Autocomplete, each with the variant, color and size props above.
- `@sorbet-ui/tokens`: 7 color scales with alpha steps, spacing, radius, shadows, z-index, breakpoints, typography and animations, as plain TypeScript objects.
- `@sorbet-ui/theme`: `lightTheme` and `darkTheme`, built with MUI `createTheme` from those tokens, and `createSorbetTheme()`, one theme with both color schemes as CSS variables.
- Dark mode with no flash: with `createSorbetTheme()`, server-rendered HTML is right in light and dark from the first paint, and switching changes an attribute instead of re-rendering. Every component resolves its colors per scheme.
- Stock MUI restyled: the theme also styles plain `@mui/material` components, so an existing app changes look without code changes.
- ESM and CommonJS builds with TypeScript types for every published package; `@sorbet-ui/react` starts with a `"use client"` directive.
- 913 unit tests (Vitest, Testing Library, jest-axe) and 427 Storybook tests that run as browser tests in Chromium, each checked with axe, in light and dark and with both theme engines.

## Screenshots

Captured from the [live Storybook](https://sorbet-ui.vercel.app). The light theme is on the left, the dark theme on the right.

**Tabs** ([story](https://sorbet-ui.vercel.app/?path=/story/molecules-tabs--all-variants)):

![Tabs in the solid, soft, outlined, ghost and plain variants, light theme on the left and dark theme on the right](docs/images/tabs-light-dark.png)

**Table** ([story](https://sorbet-ui.vercel.app/?path=/story/organisms-table--all-variants)):

![Table in the solid, soft and outlined variants with three rows of sample users, light theme on the left and dark theme on the right](docs/images/table-light-dark.png)

The Button image at the top comes from the [Button colors story](https://sorbet-ui.vercel.app/?path=/story/atoms-button--colors).

## Packages

The npm packages use the `@sorbet-ui` scope.

| Package             | Contents                                                                                                       |
| ------------------- | -------------------------------------------------------------------------------------------------------------- |
| `@sorbet-ui/react`  | The 30 components                                                                                              |
| `@sorbet-ui/theme`  | `lightTheme`, `darkTheme` and `createSorbetTheme()` (CSS variables, both schemes), built from the tokens       |
| `@sorbet-ui/tokens` | Colors (7 scales with alpha steps), spacing, radius, shadows, z-index, breakpoints, typography and animations  |
| `@sorbet-ui/core`   | Shared types, variant presets, accessibility helpers and headless state helpers (Progress and Rating use them) |

Each published package ships ESM and CommonJS builds with TypeScript types, and `@sorbet-ui/react` starts with a `"use client"` directive.

## Install

```bash
npm install @sorbet-ui/react @sorbet-ui/theme \
  @mui/material @mui/icons-material @mui/x-date-pickers \
  @emotion/react @emotion/styled dayjs
```

Or add a `SorbetProvider` (the theme in light, dark or system mode) to an existing project with the shadcn CLI:

```bash
npx shadcn@latest add https://sorbet.tahmid.space/r/theme.json
```

Material UI, MUI X Date Pickers, Emotion and dayjs are peer dependencies, so your app keeps a single copy of each. `@sorbet-ui/react` needs React 19 and either Material UI 7 with MUI X Date Pickers 8, or Material UI 9 with MUI X Date Pickers 9 (CI tests both). `@sorbet-ui/theme` works with React 18 or 19.

## Usage

```tsx
import CssBaseline from '@mui/material/CssBaseline';
import { ThemeProvider } from '@mui/material/styles';
import { Alert, Button, TextField } from '@sorbet-ui/react';
import { lightTheme } from '@sorbet-ui/theme';

export function App() {
  return (
    <ThemeProvider theme={lightTheme}>
      <CssBaseline />
      <Alert variant="soft" color="success">
        Changes saved
      </Alert>
      <TextField variant="outlined" label="Email" />
      <Button variant="solid" color="primary">
        Continue
      </Button>
      <Button variant="dash" color="info">
        Upload file
      </Button>
    </ThemeProvider>
  );
}
```

Use `darkTheme` for dark mode. For both schemes in one theme, with no flash on load, use CSS variables:

```tsx
import { ThemeProvider } from '@mui/material/styles';
import { createSorbetTheme } from '@sorbet-ui/theme';

const theme = createSorbetTheme({ colorSchemeSelector: 'data-mode' });

<ThemeProvider theme={theme} defaultMode="system">
  {/* app */}
</ThemeProvider>;
```

Add MUI's `InitColorSchemeScript` (same `attribute`) to the page so the saved mode applies before paint. Guides for Next.js, React Router, dark mode and theming are on the [website](https://sorbet.tahmid.space/docs/theming); more examples are in [DOCUMENTATION.md](DOCUMENTATION.md) and the [Storybook](https://sorbet-ui.vercel.app).

### Next.js App Router

`@sorbet-ui/react` ships with `"use client"`, so components can be imported from Server Components. Wrap the app in MUI's Emotion cache provider so styles are server-rendered in order (install `@mui/material-nextjs`), and put the `ThemeProvider` in a client component:

```tsx
// app/layout.tsx
import { AppRouterCacheProvider } from '@mui/material-nextjs/v16-appRouter';
import Providers from './Providers'; // 'use client': ThemeProvider + CssBaseline as above

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <AppRouterCacheProvider>
          <Providers>{children}</Providers>
        </AppRouterCacheProvider>
      </body>
    </html>
  );
}
```

Vite needs no extra setup. Both setups were checked with the packed packages: a fresh Next.js 16 app (static prerender, no hydration warnings) and a Vite 7 app (strict `tsc`) build and render every component family in light and dark.

## Components

All components take the 5 sizes and the 7 colors above. Drawer uses `color` as an accent edge (any color but `neutral`); its surface stays neutral.

| Component         | `variant` values                                | Notes                                                           |
| ----------------- | ----------------------------------------------- | --------------------------------------------------------------- |
| Accordion         | solid, soft, outlined, ghost, plain             | Also exports AccordionSummary, AccordionDetails                 |
| Alert             | solid, soft, outlined, ghost, plain             |                                                                 |
| Autocomplete      | solid, soft, outlined, ghost, plain             | Single and multiple; tags follow `color`                        |
| Avatar            | solid, soft, outlined, ghost, plain             | Optional `status` dot                                           |
| Badge             | solid, soft, outlined, ghost, plain             |                                                                 |
| Breadcrumbs       | solid, soft, outlined, ghost, plain             |                                                                 |
| Button            | solid, soft, outlined, dash, ghost, plain, link | `loading`, `shape`, start and end icons                         |
| Card              | solid, soft, outlined, ghost, plain             |                                                                 |
| Checkbox          | solid, soft, outlined, ghost, plain             | `label` prop                                                    |
| Chip              | solid, soft, outlined, ghost, plain             |                                                                 |
| DatePicker        | solid, soft, outlined, ghost, plain             | MUI X with dayjs; re-exports `dayjs`                            |
| Dialog            | solid, soft, outlined, ghost, plain             | Also exports DialogTitle, DialogContent, DialogActions          |
| Drawer            | solid, soft, outlined, ghost, plain             | `color` adds an accent edge (not for `neutral`)                 |
| Menu              | solid, soft, outlined, ghost, plain             | Use MenuItem children; MUI's `menu` / `selectedMenu` still work |
| Pagination        | solid, soft, outlined, ghost, plain             |                                                                 |
| Popover           | solid, soft, outlined, ghost, plain             |                                                                 |
| Progress          | solid, soft, outlined, ghost, plain             | Linear and circular                                             |
| Radio             | solid, soft, outlined, ghost, plain             | `label` prop                                                    |
| Rating            | solid, soft, outlined, ghost, plain             |                                                                 |
| Select            | solid, soft, outlined, ghost, plain             | Also exports MenuItem                                           |
| Skeleton          | solid, soft, outlined, ghost, plain             | `shape` prop; MUI shape values still work in `variant`          |
| Slider            | solid, soft, outlined, ghost, plain             |                                                                 |
| Snackbar          | solid, soft, outlined, ghost, plain             | Also exports SnackbarContent                                    |
| Stepper           | solid, soft, outlined, ghost, plain             | `steps` as data or MUI Step children; clickable steps           |
| Switch            | solid, soft, outlined, ghost, plain             |                                                                 |
| Table             | solid, soft, outlined, ghost, plain             | Sorting, row selection, pagination, sticky header               |
| Tabs              | solid, soft, outlined, ghost, plain             | Horizontal or vertical, optional panels                         |
| TextField         | solid, soft, outlined, ghost, plain             |                                                                 |
| ToggleButtonGroup | solid, soft, outlined, ghost, plain             | Also exports ToggleButton                                       |
| Tooltip           | solid, soft, outlined, ghost, plain             |                                                                 |

## Accessibility

- Every color pair the variants use is covered by `packages/tokens/src/contrast.test.ts` (212 tests), in both themes: solid `contrastText` on `main`, on the hover shade and on the pressed shade; `main` text on white, the page and paper; soft text on its tints; and 3:1 for outlined borders and icons. In dark mode, solid fills use dark ink text (slate 900) on the brighter fills.
- Storybook runs axe (WCAG 2.0/2.1 A and AA) on every story in CI, and any violation fails the build. All 427 story tests pass, including the Dark Mode stories, which render with `darkTheme`.
- The docs site's end-to-end suite runs axe on every page, block category, template and the demo, in light and dark, and with Dialog, Drawer, Menu and Popover open.
- Form controls forward `aria-label` / `aria-labelledby` to the real input; loading states name their spinner "Loading" and set `aria-busy`.
- Components rely on the keyboard and ARIA behavior of the MUI components they wrap. Automated checks are not a full audit: the library has not yet been tested with screen readers.

## Tech stack

| Area          | Tools                                                                                             |
| ------------- | ------------------------------------------------------------------------------------------------- |
| Components    | React 19, Material UI 7 or 9, MUI X Date Pickers 8 or 9, Emotion, dayjs                           |
| Language      | TypeScript 5.9                                                                                    |
| Build         | tsup (ESM, CommonJS and `.d.ts`), Turborepo 2, pnpm 10 workspaces                                 |
| Docs and demo | Storybook 10 (React + Vite) with the a11y, docs, themes and Vitest addons                         |
| Tests         | Vitest 4 (jsdom and browser mode), Testing Library, jest-axe, Playwright Chromium                 |
| Quality       | ESLint 9 with typescript-eslint, Prettier                                                         |
| Delivery      | GitHub Actions, Vercel (website and Storybook), Chromatic (visual review), Changesets, Dependabot |

## Architecture

The repo is a pnpm workspace run with Turborepo. Arrows point from a package to the packages that list it as a dependency. The two apps also list `@sorbet-ui/tokens`, and `apps/web` lists `@sorbet-ui/core`; those arrows are left out to keep the diagram readable. Material UI, MUI X, Emotion and React are peer dependencies, so an app keeps one copy of each.

```mermaid
flowchart LR
  tokens["@sorbet-ui/tokens<br/>colors, spacing, typography"]
  core["@sorbet-ui/core<br/>types, variant presets, a11y helpers"]
  theme["@sorbet-ui/theme<br/>lightTheme, darkTheme"]
  react["@sorbet-ui/react<br/>30 components"]
  mui[("Material UI 7 or 9, MUI X 8 or 9, Emotion<br/>peer dependencies")]
  docs["apps/docs<br/>Storybook, deployed on Vercel"]
  web["apps/web<br/>Next.js docs site, blocks, templates, demo"]

  tokens --> core
  tokens --> theme
  tokens --> react
  core --> react
  theme --> react
  mui -.-> theme
  mui -.-> react
  react --> docs
  theme --> docs
  react --> web
  theme --> web
```

More detail on the prop API and the variant system is in [API_ARCHITECTURE.md](API_ARCHITECTURE.md).

The overview below adds the docs site's runtime: Vercel, the `/r/*.json` block registry, and the browser-side Sentry, Clarity and Cloudflare Web Analytics. Source: [`docs/architecture.excalidraw`](docs/architecture.excalidraw) (open it at [excalidraw.com](https://excalidraw.com)).

![Sorbet UI architecture: packages, apps and the docs site at runtime](docs/architecture.svg)

## Getting started

Prerequisites:

- Node.js 22 (see `.nvmrc`)
- pnpm 10.24.0. Run `corepack enable` once and Corepack picks the version from `packageManager` in `package.json`.
- For the Storybook browser tests only: Playwright's Chromium (`pnpm exec playwright install chromium`, once).

```bash
git clone https://github.com/tahmidbintaslim/sorbet-ui.git
cd sorbet-ui
pnpm install --frozen-lockfile

pnpm build:packages      # build tokens, theme, core and react (tsup)
pnpm storybook:dev       # Storybook on http://localhost:6006
pnpm web:dev             # website on http://localhost:3000

pnpm lint
pnpm type-check
pnpm test:ci             # 913 unit tests
pnpm test:storybook:ci   # 427 Storybook tests in headless Chromium
pnpm build               # packages, Storybook and the website
```

Workspace packages resolve to their `dist/` folders, so run `pnpm build:packages` before the tests, Storybook or the website.

No environment variables are needed to install, build or test. The optional ones:

| Variable                  | Used by                                | Purpose                                                                        |
| ------------------------- | -------------------------------------- | ------------------------------------------------------------------------------ |
| `SB_URL`                  | `apps/docs/vitest.config.ts`           | Storybook URL used in links in the story test output. Default `localhost:6006` |
| `STORYBOOK_URL`           | `scripts/check-deployed-storybook.mjs` | URL the deploy check tests. Default `https://sorbet-ui.vercel.app`             |
| `CHROMATIC_PROJECT_TOKEN` | `test.yml` (repository secret)         | Publishes Storybook to Chromatic for visual review                             |
| `NPM_TOKEN`               | `release.yml` (repository secret)      | Publishes the packages to npm                                                  |

## Use with AI tools

Storybook serves an MCP server (`@storybook/addon-mcp`) that lets an AI agent look up components, props and stories instead of guessing them. `.mcp.json` registers two servers for Claude Code:

- `storybook`: `http://localhost:6006/mcp`, available while `pnpm storybook:dev` runs. It also has the `test-run` tool for story tests and accessibility checks.
- `storybook-hosted`: the Storybook published from `main` on Chromatic, for docs lookups without a local server.

[AGENTS.md](AGENTS.md) lists the rules an agent follows in this repo.

## Tests

- 913 unit tests in 36 files (Vitest, Testing Library, jsdom), including the component tests, light/dark rendering of components and the core variant helpers, a CommonJS `require()` check of the built bundle (skipped until `pnpm build:packages` has run), and 212 contrast checks for the tokens.
- 427 Storybook tests, each run in headless Chromium through Vitest browser mode with axe (any WCAG A/AA violation fails), including 144 interaction (`play`) functions.
- The docs site (`apps/web`) has a Playwright suite that runs axe on every page in light and dark.
- The CI workflow (`.github/workflows/test.yml`) runs lint, type-check, both test suites and a full build on every push and pull request to `main`. See [TESTING_GUIDE.md](TESTING_GUIDE.md) for the other workflows.

## Deployment

- **Storybook**: Vercel's GitHub integration builds every push with the settings in `vercel.json` (`turbo run build --filter=docs`, output `apps/docs/storybook-static`). `main` deploys to production at https://sorbet-ui.vercel.app; pull requests get preview deployments, which sit behind Vercel Authentication. After each production deployment, `.github/workflows/storybook-deploy-check.yml` checks that the public URL serves every component.
- **Website**: the `sorbet-ui-web` Vercel project builds `apps/web` (settings in `apps/web/vercel.json`: a Next.js static export served with clean URLs) and deploys `main` to https://sorbet.tahmid.space (also reachable at sorbet-ui-web.vercel.app).
- **Website monitoring** (optional, build-time env vars on the `sorbet-ui-web` project, see `apps/web/.env.example`): `NEXT_PUBLIC_SENTRY_DSN` turns on Sentry error monitoring and 10% tracing; `NEXT_PUBLIC_CLARITY_PROJECT_ID` turns on Microsoft Clarity in production builds. Unset, neither loads.
- Both projects skip a build when `turbo-ignore` finds that neither the app nor its workspace dependencies changed.
- **Visual review**: the CI workflow publishes Storybook to Chromatic on pushes to `main` and on pull requests from this repo, using the `CHROMATIC_PROJECT_TOKEN` secret.
- **npm**: Changesets. `.github/workflows/release.yml` opens a Version Packages pull request from the pending changesets; merging it publishes new versions and creates GitHub releases. npm provenance is enabled only when the source repository is public. To check the packed artifacts without publishing, run `pnpm build:packages && node scripts/check-npm-pack.mjs`. See [TESTING_GUIDE.md](TESTING_GUIDE.md#releasing).

## Project structure

```
sorbet-ui/
├── apps/
│   ├── docs/        Storybook config (deployed to Vercel)
│   └── web/         Next.js docs site, blocks, templates and demo (deployed to Vercel)
├── packages/
│   ├── react/       Components, unit tests and stories
│   ├── theme/       MUI light and dark themes
│   ├── tokens/      Design tokens and the contrast test
│   └── core/        Shared types and helpers
├── scripts/         Deployed Storybook check and Vercel build skip
├── docs/images/     README screenshots
└── .github/         CI, release and Dependabot config
```

## Known gaps and next steps

- No testing with a real screen reader yet (see [Accessibility](#accessibility)).

## Contributing

If Sorbet UI is useful to you, a star on GitHub helps other people find it. Looking for a place to start? See the [good first issues](https://github.com/tahmidbintaslim/sorbet-ui/labels/good%20first%20issue) and [help wanted](https://github.com/tahmidbintaslim/sorbet-ui/labels/help%20wanted).

See [CONTRIBUTING.md](CONTRIBUTING.md). Bugs and ideas go in [GitHub issues](https://github.com/tahmidbintaslim/sorbet-ui/issues). For security problems, follow [SECURITY.md](SECURITY.md).

## License

[MIT](LICENSE). Copyright 2026 Tahmid Bin Taslim Rafi ([@tahmidbintaslim](https://github.com/tahmidbintaslim)) and Sorbet UI contributors.

Sorbet UI is not affiliated with or endorsed by MUI (Material UI SAS).
