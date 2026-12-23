# Handover

Where everything lives, how to ship a change, and what is still open. Last updated December 2026.

## Where things are

| What                 | Where                                                                                                                    |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| Code                 | This repo (`main` is the source of truth; every change lands by PR)                                                      |
| Website and docs     | [sorbet.tahmid.space](https://sorbet.tahmid.space) (Vercel, deploys from `main`; `sorbetui.tahmid.space` redirects here) |
| Storybook            | [sorbet-ui.vercel.app](https://sorbet-ui.vercel.app) (Vercel) and Chromatic (visual tests)                               |
| npm                  | [`@sorbet-ui/react`](https://www.npmjs.com/package/@sorbet-ui/react), `theme`, `core`, `tokens`                          |
| Figma                | [Sorbet UI — Design System](https://www.figma.com/design/JdYLF3RT16hzJxiSuRr6Ql/Sorbet-UI-%E2%80%94-Design-System)       |
| Launch material      | [docs/marketing/product-hunt-launch-kit.md](docs/marketing/product-hunt-launch-kit.md)                                   |
| Architecture diagram | [docs/architecture.svg](docs/architecture.svg) (source: `docs/architecture.excalidraw`)                                  |

## The Figma file

| Page          | Contents                                                                                                           |
| ------------- | ------------------------------------------------------------------------------------------------------------------ |
| Cover         | Title card                                                                                                         |
| Foundations   | Variables: Primitives, Theme (Light / Dark modes), Accent (one mode per color), Spacing and radius; 15 text styles |
| Button        | Button set: 7 variants × 5 sizes, plus an overview                                                                 |
| Data display  | Badge, Chip, Avatar, Card, Tooltip, Skeleton, Table                                                                |
| Inputs        | TextField, Select, Autocomplete, DatePicker, Checkbox, Radio, Switch, Slider, Rating, ToggleButtonGroup            |
| Feedback      | Alert, Progress, Snackbar, Dialog, Drawer, Popover                                                                 |
| Navigation    | Tabs, Breadcrumbs, Pagination, Stepper, Accordion, Menu                                                            |
| Website       | Homepage, light and dark                                                                                           |
| Website pages | Docs (Introduction, Button), Blocks, Templates, Demo, Sponsor, Support: light-theme captures of the live site      |

Every component is bound to the variables. To change a component's color, set the **Accent** mode on the instance (primary, secondary, success, warning, danger, info, neutral); to preview dark mode, set the **Theme** mode on the frame. Component descriptions name the matching React component. The Figma components are a design reference: the code in `packages/react` is what ships, and Storybook shows every real state.

## Shipping a change

1. Branch from `main`, make the change, and add a changeset if a published package changes: `pnpm changeset`.
2. Run the checks in [AGENTS.md](AGENTS.md#checks-before-a-pr) (lint, type-check, unit tests, Storybook tests, site build and e2e).
3. Open a PR. CI (`.github/workflows/test.yml`) runs the same checks. Chromatic visual tests run on `main` and on PRs labelled `visual`.
4. Merge. On `main`, `release.yml` opens a "Version Packages" PR; merging that PR publishes to npm.

## Secrets and settings

Repo Actions secrets (names only; values live in GitHub settings):

- `NPM_TOKEN`: publishes to npm from `release.yml`
- `PAT`: lets the release workflow open the Version Packages PR so CI runs on it
- `CHROMATIC_PROJECT_TOKEN`: Chromatic visual tests

Site environment variables are listed in [apps/web/.env.example](apps/web/.env.example) (Sentry DSN, Clarity id). All are optional: leave one empty and that service is off.

## Open items

- **Sponsor payments.** `/sponsor` is live with the free ways to help. To turn on payment buttons, create Stripe Payment Links and paste them into `SPONSOR_LINKS` in `apps/web/lib/site.ts`. The Stripe account must finish identity verification first.
- **PR #76** (restores Changesets CLI v2) is intentionally not merged: the repo uses CLI v3 and the release workflow depends on it. Close it.
- **Repo settings** (GitHub > Settings): homepage URL `https://sorbet.tahmid.space`, topics, "Automatically delete head branches", and a `visual` label for Chromatic runs.
- **Directory listings.** Patches for shadcn-ui/ui, mui/material-ui and awesome-react-components need forks of those repos under your account before PRs can open.
- **Chromatic.** The free snapshot quota runs out quickly. Visual tests only run on `main` and on `visual`-labelled PRs to save it.
