# Testing and development guide

How to set up the repo, run the checks, add a component and cut a release. For the package layout and component pattern, see [API_ARCHITECTURE.md](API_ARCHITECTURE.md).

## Setup

Requirements:

- Node 22 (see `.nvmrc`)
- pnpm, at the version pinned in `packageManager` (run `corepack enable` once)

```bash
git clone https://github.com/tahmidbintaslim/sorbet-ui.git
cd sorbet-ui
pnpm install
pnpm build:packages   # workspace packages import each other from dist/
```

## Scripts

| Command                  | What it does                                                                 |
| ------------------------ | ---------------------------------------------------------------------------- |
| `pnpm build:packages`    | Build tokens, theme, core, icons and react with tsup                         |
| `pnpm build`             | Build the packages, Storybook and the web demo                               |
| `pnpm lint`              | ESLint in every package and app                                              |
| `pnpm type-check`        | `tsc --noEmit` in every package and the web demo (builds dependencies first) |
| `pnpm test`              | Unit tests in watch mode                                                     |
| `pnpm test:ci`           | Unit tests once (`pnpm test:unit` is the same)                               |
| `pnpm test:storybook:ci` | Every Storybook story as a test in headless Chromium                         |
| `pnpm check:all`         | `lint`, `type-check` and `test:ci`                                           |
| `pnpm storybook:dev`     | Storybook on http://localhost:6006                                           |
| `pnpm storybook:build`   | Static Storybook in `apps/docs/storybook-static`                             |
| `pnpm format`            | Prettier over TS, TSX, JSON and Markdown files                               |

`pnpm clean` deletes each package's build output, the root `node_modules` and also `pnpm-lock.yaml`. Do not commit a regenerated lockfile unless you meant to change dependencies.

## Test suites

### Unit tests

- Vitest with Testing Library in jsdom, configured per package (`packages/react/vitest.config.ts`, `packages/tokens/vitest.config.ts`) and run together from the root `vitest.config.ts`.
- 505 tests in 29 files: one file per component in `packages/react/src` (376 tests), `packages/react/src/dark-mode.test.tsx` (35 tests that render components in light and dark mode and check their text, label, background and status-dot colors, and call the `@sorbet-ui/core` variant helpers in both modes), `packages/react/src/cjs-build.test.ts` (5 tests that `require()` the built CommonJS bundle; skipped until `pnpm build:packages` has run) and `packages/tokens/src/contrast.test.ts` (89 tests).
- Six component test files also run jest-axe.

```bash
pnpm test:ci                                      # everything, once
pnpm vitest run packages/react/src/Button.test.tsx  # one file
pnpm vitest run --project=@sorbet-ui/react          # one project (or --project=tokens)
pnpm vitest run --coverage                        # with a v8 coverage report in coverage/
```

### Contrast test

`packages/tokens/src/contrast.test.ts` computes WCAG 2.x contrast ratios for the color tokens and requires 4.5:1 for:

- `contrastText` on `main` and on `dark` (solid fill and its hover)
- `main` and `dark` on white (outlined, plain and link text)
- `dark` on the `alpha12` and `alpha20` tints (soft)
- the MUI theme palette `main` colors on white

For dark mode it requires 4.5:1 for `main` text on the dark page (every color except neutral), `light` on the soft tint, the dark MUI theme's primary, success, warning and error, and the dark primary and secondary text colors on the page and on paper; and 3:1 for `main` borders and icons on the page and on paper. Dark-mode solid fills, neutral text, secondary, danger and neutral text on paper, and the light-theme ghost and plain hover tints are known gaps.

### Storybook tests

`apps/docs/vitest.config.ts` uses the Storybook Vitest plugin to turn every story in `packages/react/src/*.stories.tsx` into a test that renders it in headless Chromium and runs its `play` function. There are 372 stories, 54 of them with a `play` function. No running Storybook server is needed.

```bash
pnpm exec playwright install chromium   # first time only
pnpm build:packages
pnpm test:storybook:ci
```

When `SB_URL` is set, failure messages link to that deployed Storybook instead of `http://localhost:6006`.

## Adding a component

1. Create `packages/react/src/MyComponent.tsx`. Copy the structure of an existing component such as `Chip.tsx`: extend the MUI props, replace `variant`, `color` and `size` with the Sorbet UI unions, style with `styled()` and the tokens, and export with `React.forwardRef` and a `displayName`.
2. Add `MyComponent.test.tsx` next to it: render, each variant, keyboard and ARIA behavior, and a jest-axe check.
3. Add `MyComponent.stories.tsx` with a `play` function for the main interaction. Import test helpers from `storybook/test`.
4. Export the component and its prop types from `packages/react/src/index.ts`.
5. Add a row to the component table in `README.md`.
6. Add a changeset: `pnpm changeset`.

## CI

| Workflow                     | Trigger                                              | Jobs                                                                          |
| ---------------------------- | ---------------------------------------------------- | ----------------------------------------------------------------------------- |
| `test.yml`                   | Push and pull request to `main`                      | lint and type-check, unit tests, Storybook tests, build, Chromatic (optional) |
| `storybook-deploy-check.yml` | Successful Production deployment, weekly, or by hand | Checks that the public Storybook serves every component                       |
| `release.yml`                | Push to `main`, or run by hand                       | Opens the Version Packages PR, or publishes unreleased versions to npm        |

Vercel builds and deploys the Storybook from `vercel.json`; no workflow deploys it. `storybook-deploy-check.yml` runs `node scripts/check-deployed-storybook.mjs`, which you can also run locally. Dependabot (`.github/dependabot.yml`) opens grouped npm and GitHub Actions updates every Monday, 14 days after a release at the earliest; it does not propose npm major versions.

Every `test.yml` and `release.yml` job installs with `pnpm install --frozen-lockfile` on Node 22, and builds the packages before it runs tests. The Chromatic job builds Storybook with `--stats-json` so TurboSnap tests only the stories a change affects; it needs the `CHROMATIC_PROJECT_TOKEN` secret and is skipped on forks and Dependabot pull requests.

To run the same checks locally:

```bash
pnpm install --frozen-lockfile
pnpm lint
pnpm type-check
pnpm build:packages
pnpm test:ci
pnpm test:storybook:ci
pnpm build
```

## Releasing

Releases use [Changesets](https://github.com/changesets/changesets), like most open-source UI libraries.

1. Each pull request that changes a published package adds a changeset (`pnpm changeset`): which packages, patch / minor / major, and a line for the changelog.
2. On every push to `main`, `release.yml` opens or updates a **Version Packages** pull request that bumps the versions and writes each package's `CHANGELOG.md`.
3. Merging that pull request runs `release.yml` again. It builds, type-checks and tests, then `changeset publish` publishes every package whose version is not on npm yet, with npm provenance, tags the commit (`@sorbet-ui/react@0.2.0`) and creates a GitHub release per package.

Secrets: `NPM_TOKEN` (publish rights for the `@sorbet-ui` scope) only. CI does not start by itself on the Version Packages pull request; the release workflow runs the type check and unit tests before it publishes.

Private packages (`docs`, `web`) are never versioned or published.

## Troubleshooting

- **`Cannot find module '@sorbet-ui/tokens'` (or theme, core) in tests or Storybook**: run `pnpm build:packages`. Workspace packages resolve to their `dist/` folders.
- **`Executable doesn't exist` from Playwright**: run `pnpm exec playwright install chromium`.
- **Storybook cache problems**: delete `apps/docs/node_modules/.cache` and start Storybook again.
