import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { Link } from '@mui/material';
import { pageMeta } from '@/lib/seo';
import { ISSUE_FORM_LINKS, SITE } from '@/lib/site';
import GuidePage, { Section } from '@/components/docs/GuidePage';

export const metadata: Metadata = pageMeta({
  title: 'Terms',
  description:
    'The terms for using the Sorbet UI website and packages: the MIT license, sample content, sponsoring and what is not promised.',
  path: '/docs/terms',
});

// DRAFT for the owner to read before it goes live. Keep it in step with LICENSE, /sponsor and /docs/privacy.
const TERMS: { id: string; title: string; body: ReactNode }[] = [
  {
    id: 'license',
    title: 'MIT license',
    body: (
      <p>
        The Sorbet UI packages, blocks and templates are published under the{' '}
        <Link href={`${SITE.github}/blob/main/LICENSE`} rel="noopener">
          MIT License
        </Link>
        . You may use, copy, change and ship them, in personal and commercial work, as long as the
        license notice stays with the code. That license, not this page, governs the code.
      </p>
    ),
  },
  {
    id: 'website',
    title: 'Using this website',
    body: (
      <p>
        The website is free to read and has no accounts. Please do not attack it, overload it with
        automated requests or try to reach systems behind it. The Sorbet UI name and logo are not
        covered by the MIT License: do not use them in a way that suggests your product is Sorbet UI
        or is endorsed by it.
      </p>
    ),
  },
  {
    id: 'samples',
    title: 'Sample content',
    body: (
      <p>
        Names, companies, prices, orders and figures in the demos, blocks and templates are made up
        for illustration. They do not describe real people, customers or results.
      </p>
    ),
  },
  {
    id: 'sponsoring',
    title: 'Sponsoring',
    body: (
      <p>
        Sponsoring is a voluntary contribution toward the time spent on the project. It does not buy
        a support contract, a guarantee or a different license. Payments are handled by Stripe on
        its own pages; see the <Link href="/sponsor">sponsor page</Link>.
      </p>
    ),
  },
  {
    id: 'warranty',
    title: 'No warranty',
    body: (
      <p>
        The website and the packages are provided as is, without warranties of any kind. Test Sorbet
        UI in your own app before you rely on it. To the extent the law allows, the maintainers are
        not liable for loss or damage that comes from using them.
      </p>
    ),
  },
  {
    id: 'changes',
    title: 'Changes',
    body: (
      <p>
        These terms may be updated. This page always shows the current version. Last updated 24
        December 2026.
      </p>
    ),
  },
];

export default function Page() {
  return (
    <GuidePage
      href="/docs/terms"
      doodle="jar"
      aside="short and plain"
      toc={[
        ...TERMS.map((s) => ({ id: s.id, label: s.title, depth: 2 as const })),
        { id: 'questions', label: 'Questions', depth: 2 as const },
      ]}
    >
      <p>
        Sorbet UI is a free, open-source component library. These terms cover this website and the
        packages published from the Sorbet UI repository. What the website collects is on the{' '}
        <Link href="/docs/privacy">privacy page</Link>.
      </p>
      {TERMS.map((s) => (
        <Section key={s.id} id={s.id} title={s.title}>
          {s.body}
        </Section>
      ))}
      <Section id="questions" title="Questions">
        <p>
          To ask about this page,{' '}
          <Link href={ISSUE_FORM_LINKS.question} rel="noopener">
            open a question on GitHub
          </Link>
          .
        </p>
      </Section>
    </GuidePage>
  );
}
