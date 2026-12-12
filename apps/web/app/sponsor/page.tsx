import type { Metadata } from 'next';
import { Box, Button, Container, Link, Typography } from '@mui/material';
import { pageMeta } from '@/lib/seo';
import { SITE, SPONSOR_LINKS } from '@/lib/site';
import { scoop, type Scoop } from '@/lib/scoops';
import { SECTION_FLAVOR } from '@/lib/sections';
import PageHeader from '@/components/fun/PageHeader';
import HelpCard, { type HelpIcon } from '../support/HelpCard';

export const metadata: Metadata = pageMeta({
  title: 'Sponsor',
  description: 'Help keep Sorbet UI free and MIT-licensed: star it on GitHub, share it, contribute, or fund the time that goes into it.',
  path: '/sponsor',
});

// Free ways to help. Each card is one link.
const WAYS: { href: string; title: string; description: string; flavor: Scoop; icon: HelpIcon; testId: string }[] = [
  { href: SITE.github, title: 'Star it on GitHub', description: 'Stars help other Material UI developers find the project.', flavor: 'warning', icon: 'star', testId: 'sponsor-star' },
  { href: '/docs', title: 'Use it and share it', description: 'Try it in a project and tell a friend or your team.', flavor: 'info', icon: 'share', testId: 'sponsor-share' },
  { href: '/docs/contributing', title: 'Contribute', description: 'Fix a bug, improve the docs or add a block.', flavor: 'success', icon: 'contribute', testId: 'sponsor-contribute' },
  { href: '/support', title: 'Report what breaks', description: 'Good bug reports make every release better.', flavor: 'danger', icon: 'bug', testId: 'sponsor-report' },
];

// Stripe Payment Links; a button shows only when its link is set in lib/site.ts.
const PAYMENTS = [
  { href: SPONSOR_LINKS.monthly, label: 'Sponsor monthly', testId: 'sponsor-monthly', variant: 'contained' as const },
  { href: SPONSOR_LINKS.oneTime, label: 'Give once', testId: 'sponsor-once', variant: 'outlined' as const },
].filter((p) => p.href);

const sectionTitle = (id: string, text: string) => (
  <Typography id={id} component="h2" sx={{ fontWeight: 800, fontSize: { xs: 26, md: 30 }, letterSpacing: '-0.02em', mb: 1 }}>
    {text}
  </Typography>
);

export default function Sponsor() {
  return (
    <>
      <PageHeader bleed size="lg" flavor={SECTION_FLAVOR.docs} doodle="sundae" aside="thank you" title="Sponsor Sorbet UI">
        Sorbet UI is free, MIT-licensed and maintained by one person. If it saves you time, here is how to help it keep going.
      </PageHeader>

      <Container maxWidth="lg">
        {PAYMENTS.length > 0 && (
          <Box
            component="section"
            aria-labelledby="fund"
            data-testid="sponsor-fund"
            sx={{ mt: { xs: 4, md: 6 }, p: { xs: 2.5, md: 3 }, borderRadius: 5, bgcolor: scoop('primary', 'tint'), border: '2px dashed', borderColor: scoop('primary', 'fill') }}
          >
            {sectionTitle('fund', 'Fund the work')}
            <Typography color="text.secondary" sx={{ mb: 2, maxWidth: 680 }}>
              Your support pays for the time that goes into new components, fixes and docs. Payments go through Stripe; you choose the amount on the next page. Sponsoring
              does not buy a support contract or change the license.
            </Typography>
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1.5 }}>
              {PAYMENTS.map((p) => (
                <Button key={p.testId} href={p.href} rel="noopener" variant={p.variant} size="large" data-testid={p.testId}>
                  {p.label}
                </Button>
              ))}
            </Box>
          </Box>
        )}

        <Box component="section" aria-labelledby="free-ways" sx={{ mt: { xs: 4, md: 6 } }}>
          {sectionTitle('free-ways', PAYMENTS.length > 0 ? 'Other ways to help' : 'Ways to help')}
          <Typography color="text.secondary" sx={{ mb: 3 }}>
            None of these cost anything, and all of them help.
          </Typography>
          <Box component="ul" sx={{ listStyle: 'none', p: 0, m: 0, display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr', md: 'repeat(4, 1fr)' }, gap: 2 }}>
            {WAYS.map((w) => (
              <li key={w.title}>
                <HelpCard {...w} />
              </li>
            ))}
          </Box>
        </Box>

        <Typography color="text.secondary" sx={{ mt: { xs: 5, md: 6 } }}>
          Questions about sponsoring? Ask on <Link href={`${SITE.github}/issues/new?template=question.yml`} rel="noopener">GitHub</Link>.
        </Typography>
      </Container>
    </>
  );
}
