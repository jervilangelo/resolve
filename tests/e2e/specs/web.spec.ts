/**
 * Resolve — Take every thought captive.
 * Copyright © Jervil Angelo De Leon. All rights reserved.
 * Proprietary source code. Unauthorized copying, modification, or distribution is prohibited.
 * See LICENSE for terms and applicable exceptions.
 */

import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test('home page shows the mission heading, brand artwork and browser availability', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/');
  await expect(page).toHaveTitle(/Resolve/);
  await expect(
    page.getByRole('heading', { level: 1, name: 'Take every thought captive' }),
  ).toBeVisible();
  const hero = page.locator('section[aria-labelledby="hero-title"]');
  await expect(hero.locator('img[src*="horizontal-light.svg"]')).toBeVisible();
  await page.emulateMedia({ colorScheme: 'dark' });
  await expect(hero.locator('img[src*="horizontal-dark.svg"]')).toBeVisible();
  await expect(page.getByRole('link', { name: 'Resolve home' })).toBeVisible();
  await expect(page.getByText('No account required · Chrome, Edge and Brave')).toBeVisible();
  expect(errors).toEqual([]);
});

test('no horizontal overflow', async ({ page }) => {
  await page.goto('/');
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);
});

test('dark theme swaps to the dark logo artwork', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  // The landing page has its own dark hero; the shared site header is on the other pages.
  await page.goto('/privacy');
  await expect(page.locator('header img[src*="-dark.svg"]')).toBeVisible();
  await expect(page.locator('header img[src*="-light.svg"]')).toBeHidden();
});

test('unknown routes return the branded 404', async ({ page }) => {
  const response = await page.goto('/does-not-exist');
  expect(response?.status()).toBe(404);
  await expect(page.getByRole('heading', { name: 'Page not found' })).toBeVisible();
});

test.describe('accessibility (WCAG 2.1 A/AA, axe)', () => {
  for (const scheme of ['light', 'dark'] as const) {
    for (const path of [
      '/',
      '/does-not-exist',
      '/privacy',
      '/terms',
      '/support',
      '/tutorial/',
      '/about',
      '/faq',
      '/downloads/',
      '/website-protection/',
    ]) {
      test(`${path} in ${scheme} mode has no violations`, async ({ page }) => {
        // Reduced motion: contrast is measured on the settled page, not mid-animation.
        await page.emulateMedia({ colorScheme: scheme, reducedMotion: 'reduce' });
        await page.goto(path);
        const results = await new AxeBuilder({ page })
          .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
          .analyze();
        expect(results.violations.map((v) => `${v.id}: ${v.help}`)).toEqual([]);
      });
    }
  }
});

test('public information pages render and are linked from every page', async ({ page }) => {
  await page.goto('/');
  for (const [label, heading] of [
    ['About', 'About Resolve'],
    ['Tutorial', 'How to use Resolve'],
    ['FAQ', 'Frequently asked questions'],
    ['Download', 'Download Resolve'],
    ['Website Protection', 'Website Protection powered by BantayDNS'],
    ['Support Resolve', 'Help keep Resolve available'],
    ['Privacy', 'Privacy policy'],
    ['Terms', 'Terms of use'],
  ] as const) {
    await page.getByRole('navigation', { name: 'Site' }).getByRole('link', { name: label }).click();
    await expect(page.getByRole('heading', { level: 1, name: heading })).toBeVisible();
  }
  // The privacy policy states the core guarantee plainly.
  await page.goto('/privacy');
  await expect(page.getByText('does not upload media for analysis')).toBeVisible();
});

test('the tutorial covers the whole journey with described media', async ({ page }) => {
  await page.goto('/tutorial');
  for (const name of [
    'Get Resolve',
    'Install the extension',
    'Check Website Protection',
    'Blur sensitive images',
    'Use Focus Mode',
    'Fix common problems',
  ]) {
    await expect(page.getByRole('heading', { level: 2, name })).toBeVisible();
  }
  const images = page.locator('article img');
  await expect(page.getByRole('img', { name: /active BantayDNS dataset/ })).toBeVisible();
  expect(await images.count()).toBeGreaterThanOrEqual(3);
  for (const alt of await images.evaluateAll((els) => els.map((e) => e.getAttribute('alt')))) {
    expect((alt ?? '').length).toBeGreaterThan(20);
  }
  await expect(page.locator('video track[kind="captions"]')).toHaveCount(1);
  // Keyboard: the section links move focus through the contents list.
  await page
    .getByRole('navigation', { name: 'Tutorial sections' })
    .getByRole('link', { name: 'Use Focus Mode' })
    .click();
  await expect(page).toHaveURL(/#focus$/);
  expect(await page.content()).not.toMatch(/demo\.(member|partner|guest)@/);
  // Old links keep working.
  await page.goto('/getting-started');
  await expect(page.getByRole('heading', { level: 1, name: 'How to use Resolve' })).toBeVisible();
});

test('about page describes the local features and Christian roots', async ({ page }) => {
  await page.goto('/about');
  await expect(
    page.getByText('Resolve is a free Christian browser extension for digital discipline'),
  ).toBeVisible();
  await expect(page.getByText('never a replacement for membership')).toBeVisible();
  await expect(page.getByText('Like any tool, Resolve can be bypassed.')).toBeVisible();
  await expect(page.getByRole('link', { name: 'View my portfolio' })).toHaveAttribute(
    'href',
    'https://jervilangelo.online',
  );
  await expect(page.locator('main')).not.toContainText('2 Corinthians');
});

test('the FAQ explains both local features', async ({ page }) => {
  await page.goto('/faq');
  await expect(page.getByText('Does the timer survive a browser restart?')).toBeVisible();
  await expect(page.getByText('Are my images uploaded to be checked?')).toBeVisible();
});

test('the Support page shows the GCash QR code with a short scanning caption', async ({ page }) => {
  await page.goto('/support');
  const qr = page.getByRole('img', { name: 'GCash InstaPay QR code for donations to Resolve' });
  await expect(qr).toBeVisible();
  await expect
    .poll(() => qr.evaluate((img: HTMLImageElement) => img.naturalWidth))
    .toBeGreaterThan(0);
  await expect(
    page.getByText('Scan with GCash, or any bank app that reads InstaPay QR Ph codes.'),
  ).toBeVisible();
  await expect(page.getByText('The GCash QR code will appear here soon.')).toHaveCount(0);
});

test('the landing page features Focus Mode with a link to its tutorial steps', async ({ page }) => {
  await page.goto('/');
  const features = page.locator('#features');
  await expect(features.getByRole('heading', { name: 'Focus Mode', exact: true })).toBeVisible();
  await expect(features.getByText('Temporarily block distracting websites')).toBeVisible();
  await expect(features.getByRole('link', { name: 'How Focus Mode works' })).toHaveAttribute(
    'href',
    '/tutorial/#focus',
  );
});

test('the Support page invites partners and sponsors by email', async ({ page }) => {
  await page.goto('/support');
  await expect(page.getByRole('heading', { name: 'Partner with Resolve' })).toBeVisible();
  const link = page.getByRole('link', { name: 'deleonangelojervil@gmail.com' });
  await expect(link).toHaveAttribute(
    'href',
    'mailto:deleonangelojervil@gmail.com?subject=Resolve%20Partnership%20or%20Sponsorship',
  );
  // The donation options stay in place.
  await expect(page.getByRole('heading', { name: 'Donate with GCash' })).toBeVisible();
});

const PUBLIC_PAGES = [
  '/',
  '/website-protection',
  '/downloads',
  '/tutorial',
  '/faq',
  '/about',
  '/support',
  '/privacy',
  '/terms',
];

test('public pages have their own canonical URL, title, description and social preview', async ({
  page,
}) => {
  const titles = new Set<string>();
  for (const path of PUBLIC_PAGES) {
    await page.goto(path);
    const canonical = await page.locator('link[rel="canonical"]').getAttribute('href');
    expect(new URL(canonical ?? '').pathname).toBe(path === '/' ? path : `${path}/`);
    expect(await page.locator('meta[property="og:url"]').getAttribute('content')).toBe(canonical);
    const description = await page.locator('meta[name="description"]').getAttribute('content');
    expect(description?.length ?? 0).toBeGreaterThan(50);
    expect(description?.length ?? 0).toBeLessThanOrEqual(170);
    titles.add(await page.title());
    await expect(page.locator('meta[name="robots"]')).toHaveCount(0);
    await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
  }
  expect(titles.size).toBe(PUBLIC_PAGES.length);
});

test('the sitemap lists exactly the public pages and robots.txt points to it', async ({
  request,
}) => {
  const sitemap = await request.get('/sitemap.xml');
  expect(sitemap.status()).toBe(200);
  const locs = [...(await sitemap.text()).matchAll(/<loc>([^<]+)<\/loc>/g)].map(
    (m) => new URL(m[1] ?? '').pathname.replace(/\/$/, '') || '/',
  );
  expect(locs).toEqual(PUBLIC_PAGES);
  const robots = await (await request.get('/robots.txt')).text();
  expect(robots).toMatch(/^Sitemap: https?:\/\/[^/]+\/sitemap\.xml$/m);
  expect(robots).toContain('User-Agent: *');
});

test('the home page explains Resolve and describes it accurately in structured data', async ({
  page,
}) => {
  await page.goto('/');
  await expect(page).toHaveTitle('Resolve | Free Christian Website Blocker and Browser Extension');
  await expect(page.getByRole('heading', { name: 'Take every thought captive' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'How BantayDNS protection works' })).toHaveAttribute(
    'href',
    '/website-protection/',
  );
  await expect(page.getByRole('link', { name: 'Download free' })).toHaveAttribute(
    'href',
    '/downloads/',
  );
  await expect(page.getByRole('link', { name: 'See how it works' })).toHaveAttribute(
    'href',
    '/tutorial/',
  );
  const blocks = await page.locator('script[type="application/ld+json"]').allTextContents();
  const data = blocks.flatMap((b) => JSON.parse(b) as { '@type': string; offers?: unknown }[]);
  expect(data.map((d) => d['@type'])).toEqual(['WebSite', 'SoftwareApplication']);
  expect(data[1]?.offers).toMatchObject({ price: '0' });
});

test('pages that are not public are kept out of the index', async ({ page }) => {
  for (const path of ['/invite', '/auth/error', '/removed', '/does-not-exist']) {
    await page.goto(path);
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
  }
});
