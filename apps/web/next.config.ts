import type { NextConfig } from 'next';
import { withSentryConfig } from '@sentry/nextjs/config';

const config: NextConfig = {
  reactStrictMode: true,
  // Fully static site: every route is prerendered at build time.
  output: 'export',
  images: { unoptimized: true },
};

// Client-side Sentry only (static export, no server). Source-map upload is off until a SENTRY_AUTH_TOKEN is set up.
export default withSentryConfig(config, { silent: true, telemetry: false, sourcemaps: { disable: true } });
