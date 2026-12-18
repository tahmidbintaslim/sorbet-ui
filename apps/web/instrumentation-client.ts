// Browser SDK only: the site is a static export with no server, so @sentry/nextjs's server and bundler parts are unused.
import * as Sentry from '@sentry/react';
import Clarity from '@microsoft/clarity';

// Both are opt-in by env var: with neither set, nothing is loaded or sent.
const SENTRY_DSN = process.env.NEXT_PUBLIC_SENTRY_DSN;
const CLARITY_ID = process.env.NEXT_PUBLIC_CLARITY_PROJECT_ID;

if (SENTRY_DSN) {
  Sentry.init({
    dsn: SENTRY_DSN,
    integrations: [Sentry.browserTracingIntegration()],
    tracesSampleRate: 0.1,
    // No PII: no user fields, cookies, headers or bodies.
    dataCollection: { userInfo: false, cookies: false, httpHeaders: false, httpBodies: [] },
  });
}

// Clarity: production builds only, injected once the page is idle so it never blocks first paint.
if (CLARITY_ID && process.env.NODE_ENV === 'production') {
  const start = () => Clarity.init(CLARITY_ID);
  const idle = () => ('requestIdleCallback' in window ? requestIdleCallback(start) : setTimeout(start, 1));
  if (document.readyState === 'complete') idle();
  else window.addEventListener('load', idle, { once: true });
}
