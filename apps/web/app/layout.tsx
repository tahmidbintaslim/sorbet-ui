import type { Metadata, Viewport } from 'next';
import { Caveat, Inter, JetBrains_Mono } from 'next/font/google';
import { AppRouterCacheProvider } from '@mui/material-nextjs/v13-appRouter';
import InitColorSchemeScript from '@mui/material/InitColorSchemeScript';
import ColorModeProvider from '@/components/ColorMode';
import SiteShell from '@/components/SiteShell';
import { COLOR_MODE_KEY, COLOR_SCHEME_ATTRIBUTE, SITE } from '@/lib/site';
import { SITE_URL, pageMeta } from '@/lib/seo';

// Runs before first paint: marks <html data-mode> with the saved choice or the OS
// setting. The theme is CSS variables with both schemes (components/ColorMode.tsx),
// so the server-rendered page is already right in either scheme; this only picks one.
const INIT_SCHEME = (
  <InitColorSchemeScript attribute={COLOR_SCHEME_ATTRIBUTE} modeStorageKey={COLOR_MODE_KEY} defaultMode="system" />
);

export const metadata: Metadata = {
  ...pageMeta({ path: '/' }),
  metadataBase: new URL(SITE_URL),
  title: { default: `${SITE.name}: ${SITE.tagline}`, template: `%s | ${SITE.name}` },
};

// Structured data for search engines: the site and the library it documents.
const JSON_LD = {
  '@context': 'https://schema.org',
  '@graph': [
    { '@type': 'WebSite', name: SITE.name, url: SITE_URL, description: SITE.description },
    {
      '@type': 'SoftwareSourceCode',
      name: SITE.name,
      description: SITE.description,
      codeRepository: SITE.github,
      programmingLanguage: 'TypeScript',
      license: 'https://opensource.org/licenses/MIT',
    },
  ],
};

const sans = Inter({ subsets: ['latin'], variable: '--font-sans', display: 'swap' });
// Handwriting for the hand-drawn notes on the landing page (one weight, not preloaded).
const hand = Caveat({ subsets: ['latin'], weight: '700', variable: '--font-hand', display: 'swap', preload: false });
const mono = JetBrains_Mono({ subsets: ['latin'], variable: '--font-mono', display: 'swap' });

export const viewport: Viewport = { width: 'device-width', initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${sans.variable} ${mono.variable} ${hand.variable}`} suppressHydrationWarning>
      <body>
        {INIT_SCHEME}
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(JSON_LD) }} />
        <AppRouterCacheProvider options={{ enableCssLayer: false }}>
          <ColorModeProvider>
            <SiteShell>{children}</SiteShell>
          </ColorModeProvider>
        </AppRouterCacheProvider>
        {/* Cloudflare Web Analytics: cookie-free page views and Core Web Vitals. The token is public. */}
        <script defer src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon='{"token": "fbfeffffe24941469bd140814f0dc753"}' />
      </body>
    </html>
  );
}
