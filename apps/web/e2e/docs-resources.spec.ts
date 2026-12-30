import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { expect, test, type Locator } from '@playwright/test';
import { SITE, SPONSOR_LINKS } from '../lib/site';

// Help, support and resources: FAQ, changelog, support cards, footer and /llms.txt.
const GH = 'https://github.com/tahmidbintaslim/sorbet-ui';

async function expectIssueForm(link: Locator, name: string) {
  await expect(link).toHaveAttribute('href', /^https:\/\/github\.com\//);
  const url = new URL((await link.getAttribute('href'))!);
  expect(`${url.origin}${url.pathname}`).toBe(`${GH}/issues/new`);
  const filename = url.searchParams.get('template') ?? '';
  expect(filename).toMatch(/^[\w-]+\.yml$/);
  const form = readFileSync(new URL(`../../../.github/ISSUE_TEMPLATE/${filename}`, import.meta.url), 'utf8');
  expect(form.split(/\r?\n/)).toContain(`name: ${name}`);
}

test.beforeEach(async ({ page }) => {
  await page.route('https://api.github.com/**', (r) => r.fulfill({ json: { stargazers_count: 42 } }));
});

test('faq: a question opens and closes from the keyboard', async ({ page }) => {
  await page.goto('/docs/faq');
  const q = page.getByRole('button', { name: 'Can I install it from npm?' });
  await expect(q).toHaveAttribute('aria-expanded', 'false');
  await q.focus();
  await page.keyboard.press('Enter');
  await expect(q).toHaveAttribute('aria-expanded', 'true');
  const panel = page.locator(`#${await q.getAttribute('aria-controls')}`);
  await expect(panel).toContainText('Version 0.2.0 is on npm');
  await page.keyboard.press('Space');
  await expect(q).toHaveAttribute('aria-expanded', 'false');
});

test('faq: a #hash link opens that question, and FAQPage JSON-LD lists every question', async ({ page }) => {
  await page.goto('/docs/faq#license');
  await expect(page.getByRole('button', { name: 'What is the license?' })).toHaveAttribute('aria-expanded', 'true');
  const ld = await page.locator('script[type="application/ld+json"]').evaluateAll((els) => els.map((e) => JSON.parse(e.textContent ?? '{}')));
  const faq = ld.find((d) => d['@type'] === 'FAQPage');
  expect(faq).toBeTruthy();
  const buttons = await page.getByTestId('guide-body').locator('.MuiAccordionSummary-root').count();
  expect(faq.mainEntity.length).toBe(buttons);
  expect(faq.mainEntity.length).toBeGreaterThanOrEqual(12);
});

test('changelog: lists root and package releases with distinct links', async ({ page }) => {
  const repo = fileURLToPath(new URL('../../../', import.meta.url));
  const rootMd = readFileSync(join(repo, 'CHANGELOG.md'), 'utf8');
  const versions = (md: string) => [...md.matchAll(/^##\s+\[?([^\]\s]+)\]?/gm)].map((m) => m[1]);
  const rootVersions = versions(rootMd);
  expect(rootVersions.length).toBeGreaterThan(0);

  const packages = readdirSync(join(repo, 'packages'), { withFileTypes: true }).flatMap((entry) => {
    if (!entry.isDirectory()) return [];
    const dir = join(repo, 'packages', entry.name);
    const file = join(dir, 'CHANGELOG.md');
    if (!existsSync(file)) return [];
    const { name } = JSON.parse(readFileSync(join(dir, 'package.json'), 'utf8')) as { name: string };
    return [{ name, versions: versions(readFileSync(file, 'utf8')) }];
  });
  const histories = [{ name: '', versions: rootVersions }, ...packages];
  const expectedCount = histories.reduce((total, history) => total + history.versions.length, 0);

  await page.goto('/docs/changelog');
  const body = page.getByTestId('guide-body');
  await expect(body.getByTestId('release')).toHaveCount(expectedCount);
  const compactToc = page.getByTestId('toc-disclosure');
  const onCompact = await compactToc.isVisible();
  const toc = onCompact ? compactToc : page.getByTestId('toc');
  const summary = compactToc.locator('summary');
  const usedAnchors = new Set<string>();

  for (const history of histories) {
    for (const [index, version] of history.versions.entries()) {
      const title = history.name ? `${history.name} ${version}` : `Version ${version}`;
      const label = `Copy link to ${title}`;
      const headingLink = page.getByRole('link', { name: label, exact: true });
      const section = body.getByRole('region').filter({ has: headingLink });
      const heading = section.getByRole('heading', { level: 2 });
      await expect(heading).toBeVisible();
      await expect(section.getByTestId('release')).toHaveAttribute('data-version', version);
      // Packages carry the newest versions, so only their first entry is the latest.
      await expect(section.getByText('Latest', { exact: true })).toHaveCount(history.name && index === 0 ? 1 : 0);

      const id = await heading.getAttribute('id');
      expect(id, title).toBeTruthy();
      const href = `#${id}`;
      expect(usedAnchors.has(href), title).toBe(false);
      usedAnchors.add(href);

      if (onCompact && (await compactToc.getAttribute('open')) === null) {
        await summary.click();
      }
      const tocLink = toc.getByRole('link', {
        name: history.name ? title : version,
        exact: true,
      });
      await expect(tocLink).toHaveAttribute('href', href);
      if (index === 0) {
        await tocLink.click();
        await expect(page).toHaveURL((url) => url.hash === href);
        await expect(heading).toBeInViewport();
        if (onCompact) await expect(compactToc).not.toHaveAttribute('open');
      }
    }
  }

  // Root changelog categories still appear as headings.
  const rootSections = body.getByRole('region').filter({
    has: page.getByRole('link', { name: /^Copy link to Version / }),
  });
  const categories = new Set([...rootMd.matchAll(/^###\s+(.+)$/gm)].map((m) => m[1]));
  for (const c of categories) {
    await expect(rootSections.getByRole('heading', { level: 3, name: c }).first()).toBeVisible();
  }
});

test('support: cards link to the right places on GitHub and the site', async ({ page }) => {
  await page.goto('/support');
  const expected: Record<string, string> = {
    'help-docs': '/docs',
    'help-faq': '/docs/faq',
    'help-security': `${GH}/blob/main/SECURITY.md`,
    'help-contributing': '/docs/contributing',
    'help-changelog': '/docs/changelog',
  };
  for (const [id, href] of Object.entries(expected)) await expect(page.getByTestId(id), id).toHaveAttribute('href', href);
  await expectIssueForm(page.getByTestId('help-bug'), 'Bug report');
  await expectIssueForm(page.getByTestId('help-feature'), 'Feature request');
  await expectIssueForm(page.getByTestId('help-question'), 'Question');
  // Discussions are off for the repo, so the page never sends people there.
  await expect(page.locator('a[href*="/discussions"]')).toHaveCount(0);
  await expect(page.getByTestId('security-callout').getByRole('link', { name: 'Report a vulnerability' })).toHaveAttribute('href', `${GH}/security/advisories/new`);
  await expect(page.getByTestId('issue-checklist').locator('li')).toHaveCount(6);
  // Top questions open from the keyboard too.
  const q = page.getByRole('button', { name: 'Which Material UI versions are supported?' });
  await q.focus();
  await page.keyboard.press('Enter');
  await expect(q).toHaveAttribute('aria-expanded', 'true');
});

test('contributing, footer and FAQ: help leads to GitHub issue forms', async ({ page }) => {
  await page.goto('/docs/contributing');
  const guide = page.getByTestId('guide-body');
  await expectIssueForm(guide.getByRole('link', { name: 'Report a bug' }), 'Bug report');
  await expectIssueForm(guide.getByRole('link', { name: 'Request a feature' }), 'Feature request');
  await expectIssueForm(page.getByRole('contentinfo').getByRole('link', { name: 'Report a bug' }), 'Bug report');
  await page.goto('/docs/faq#get-help');
  const help = page.getByRole('button', { name: 'Where do I ask a question or report a bug?' });
  const answer = page.locator(`#${await help.getAttribute('aria-controls')}`);
  await expect(answer).toContainText(/GitHub form for a question/);
  await expect(answer.getByRole('link', { name: 'Support' })).toHaveAttribute('href', '/support');
});

test('support: the search button opens the docs search', async ({ page }) => {
  await page.goto('/support');
  await page.getByTestId('docs-search-button').click();
  await expect(page.getByRole('dialog')).toBeVisible();
});

test('footer: columns are there and every internal link resolves', async ({ page, request }) => {
  await page.goto('/');
  const footer = page.getByRole('contentinfo');
  for (const h of ['Docs', 'Resources', 'Community']) await expect(footer.getByRole('heading', { level: 2, name: h })).toBeVisible();
  await expect(footer).toContainText('MIT licensed');
  await expect(footer).toContainText(String(new Date().getFullYear()));
  const hrefs = await footer.locator('a[href^="/"]').evaluateAll((els) => [...new Set(els.map((a) => a.getAttribute('href')!))]);
  for (const p of ['/docs', '/docs/installation', '/docs/changelog', '/docs/brand', '/support', '/docs/contributing']) expect(hrefs).toContain(p);
  for (const href of hrefs) {
    const res = await request.get(href);
    expect(res.status(), href).toBe(200);
  }
});

test('llms.txt: responds with links to every docs page', async ({ request }) => {
  const res = await request.get('/llms.txt');
  expect(res.status()).toBe(200);
  const body = await res.text();
  expect(body.startsWith('# Sorbet UI')).toBe(true);
  expect(body).toContain('/docs/installation)');
  expect(body).toContain('/docs/components/button)');
  expect(body).toMatch(/^## Getting started$/m);
});

test('sponsor: lists the free ways to help, and payment buttons only for configured links', async ({ page }) => {
  await page.goto('/sponsor');
  await expect(page.getByRole('heading', { level: 1, name: 'Sponsor Sorbet UI' })).toBeVisible();
  await expect(page.getByTestId('sponsor-star')).toHaveAttribute('href', SITE.github);
  await expect(page.getByTestId('sponsor-contribute')).toHaveAttribute('href', '/docs/contributing');
  const configured = [SPONSOR_LINKS.monthly, SPONSOR_LINKS.oneTime].filter(Boolean);
  await expect(page.getByTestId('sponsor-fund')).toHaveCount(configured.length > 0 ? 1 : 0);
  if (SPONSOR_LINKS.monthly) await expect(page.getByTestId('sponsor-monthly')).toHaveAttribute('href', SPONSOR_LINKS.monthly);
  if (SPONSOR_LINKS.oneTime) await expect(page.getByTestId('sponsor-once')).toHaveAttribute('href', SPONSOR_LINKS.oneTime);
  await expect(page.locator('footer').getByRole('link', { name: 'Sponsor' })).toHaveAttribute('href', '/sponsor');
});
