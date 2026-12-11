import { defineConfig, devices } from '@playwright/test';
import { existsSync } from 'node:fs';

// Use the preinstalled Chromium when present (cloud sandbox); otherwise
// Playwright's own browser from `playwright install`.
const preinstalled = '/opt/pw-browsers/chromium';
const executablePath =
  process.env.PW_CHROMIUM_PATH ?? (existsSync(preinstalled) ? preinstalled : undefined);

// The static server (e2e/serve.mjs) reads PORT too, so `PORT=4310 pnpm test:e2e` works
// when 3100 is taken.
const port = Number(process.env.PORT ?? 3100);
const baseURL = `http://localhost:${port}`;

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  retries: process.env.CI ? 1 : 0,
  reporter: [['list']],
  use: {
    baseURL,
    launchOptions: { executablePath, args: ['--no-sandbox'] },
  },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'], launchOptions: { executablePath, args: ['--no-sandbox'] } } },
    {
      name: 'mobile',
      use: {
        viewport: { width: 375, height: 800 },
        isMobile: false,
        launchOptions: { executablePath, args: ['--no-sandbox'] },
      },
    },
  ],
  // Serves the static export; run `pnpm build` first.
  webServer: { command: 'node e2e/serve.mjs', url: baseURL, reuseExistingServer: !process.env.CI },
});
