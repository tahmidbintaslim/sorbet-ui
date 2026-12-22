import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { Link } from '@mui/material';
import { pageMeta } from '@/lib/seo';
import { ISSUE_FORM_LINKS } from '@/lib/site';
import GuidePage, { Section } from '@/components/docs/GuidePage';

export const metadata: Metadata = pageMeta({
  title: 'Privacy',
  description: 'What the Sorbet UI website collects when you visit: session analytics, error reports and a star count from GitHub. No accounts, no ads.',
  path: '/docs/privacy',
});

const ext = (href: string, label: string) => (
  <Link href={href} rel="noopener">
    {label}
  </Link>
);

// Each entry mirrors code in this repo (instrumentation-client.ts, GitHubStars.tsx, lib/site.ts):
// keep it in step when a service is added or removed.
const SERVICES: { id: string; title: string; body: ReactNode }[] = [
  {
    id: 'sessions',
    title: 'Session analytics (Microsoft Clarity)',
    body: (
      <p>
        Clarity records clicks, scrolling and page layout to show where the site is hard to use. It sets cookies to tell visits apart
        and masks text you type. See the {ext('https://privacy.microsoft.com/privacystatement', 'Microsoft privacy statement')}.
      </p>
    ),
  },
  {
    id: 'errors',
    title: 'Error reports (Sentry)',
    body: (
      <p>
        When a page throws an error, Sentry receives the error, the page address and your browser type, plus timing for one in ten
        page loads. It is set not to collect cookies, request headers, request bodies or user details. See the{' '}
        {ext('https://sentry.io/privacy/', 'Sentry privacy policy')}.
      </p>
    ),
  },
  {
    id: 'github',
    title: 'Star count (GitHub)',
    body: (
      <p>
        The star count in the header and footer comes from the GitHub API, so your browser makes one request to GitHub when a page
        loads. See the{' '}
        {ext('https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement', 'GitHub privacy statement')}.
      </p>
    ),
  },
  {
    id: 'sponsoring',
    title: 'Sponsoring (Stripe)',
    body: (
      <p>
        The links on the <Link href="/sponsor">sponsor page</Link> open a payment page hosted by Stripe. Payment details go to
        Stripe and never to this site. See the {ext('https://stripe.com/privacy', 'Stripe privacy policy')}.
      </p>
    ),
  },
];

export default function Page() {
  return (
    <GuidePage
      href="/docs/privacy"
      doodle="jar"
      aside="short and plain"
      toc={[...SERVICES.map((s) => ({ id: s.id, label: s.title, depth: 2 as const })), { id: 'questions', label: 'Questions', depth: 2 as const }]}
    >
      <p>
        The Sorbet UI website has no accounts and no ads. This page lists every service that receives data when you visit. The
        packages you install from npm run in your own app and send nothing to us.
      </p>
      {SERVICES.map((s) => (
        <Section key={s.id} id={s.id} title={s.title}>
          {s.body}
        </Section>
      ))}
      <Section id="questions" title="Questions">
        <p>
          To ask about this page, {ext(ISSUE_FORM_LINKS.question, 'open a question on GitHub')}.
        </p>
      </Section>
    </GuidePage>
  );
}
