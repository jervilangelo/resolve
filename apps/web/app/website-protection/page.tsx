/**
 * Resolve — Take every thought captive.
 * Copyright © Jervil Angelo De Leon. All rights reserved.
 * Proprietary source code. Unauthorized copying, modification, or distribution is prohibited.
 * See LICENSE for terms and applicable exceptions.
 */

import Link from 'next/link';
import { PageHero, Section } from '@/components/prose-page';
import { latestBantayDNS } from '@/lib/bantaydns';
import { absoluteUrl, pageMetadata } from '@/lib/seo';
import { BANTAYDNS_REPOSITORY, BANTAYDNS_SITE } from '@/lib/site';

export const metadata = pageMetadata({
  path: '/website-protection',
  title: 'Adult and Gambling Website Protection',
  description:
    'Block listed pornography and online gambling websites in your browser with BantayDNS, an open-source domain blocklist with Philippine and international coverage.',
});

export default async function WebsiteProtectionPage() {
  const dataset = await latestBantayDNS();
  const breadcrumb = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Resolve', item: absoluteUrl('/') },
      {
        '@type': 'ListItem',
        position: 2,
        name: 'Website Protection',
        item: absoluteUrl('/website-protection'),
      },
    ],
  };
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumb).replace(/</g, '\\u003c') }}
      />
      <PageHero
        title="Website Protection powered by BantayDNS"
        intro={
          <p>
            Resolve helps believers set practical online boundaries by blocking access to listed
            pornography and online gambling websites. Protection is enabled by default and needs no
            account.
          </p>
        }
      />
      <div className="mx-auto max-w-3xl space-y-10 px-5 py-14 leading-relaxed sm:px-8 [&_a]:underline [&_a]:underline-offset-4 [&_h2]:text-xl [&_h2]:font-semibold [&_p]:mt-3">
        <nav aria-label="Breadcrumb" className="text-muted-foreground text-sm">
          <Link href="/">Resolve</Link> / Website Protection
        </nav>
        <Section title="Philippine and international coverage">
          <p>
            <a href={BANTAYDNS_SITE}>BantayDNS</a> is a free,{' '}
            <a href={BANTAYDNS_REPOSITORY}>open-source</a> domain blocklist with a focus on the
            Filipino digital landscape. Resolve uses its maintained adult and gambling lists, which
            include both Philippine and international domains.
          </p>
          {dataset && (
            <p>
              The expanded BantayDNS snapshot published at this site’s last build contained{' '}
              <strong>{dataset.published.toLocaleString('en-PH')} hostnames</strong>. The dataset
              was last updated on{' '}
              <time dateTime={dataset.updatedAt}>
                {new Intl.DateTimeFormat('en-PH', {
                  dateStyle: 'long',
                  timeZone: 'Asia/Manila',
                }).format(new Date(dataset.updatedAt))}
              </time>
              .
            </p>
          )}
          <p>
            <a href={dataset?.url ?? BANTAYDNS_REPOSITORY + '/releases'}>
              View the published BantayDNS dataset
            </a>
            . The Website Protection panel shows the version and actual hostname count enforced by
            your installation. Resolve skips entries that fail its domain safety checks, including
            shared public suffixes.
          </p>
        </Section>
        <Section title="How Resolve blocks websites">
          <p>
            Resolve’s rules block navigation to listed hostnames in your browser. The bundled list
            works offline once the browser has loaded its rules. The extension checks for new
            BantayDNS releases daily and verifies the downloaded files before updating local rules.
            The update check requests public release files and sends no URLs you visit.
          </p>
          <p>
            A site can still open when its hostname is absent from the list. BantayDNS uses
            exact-host and subtree rules, so coverage can vary between a domain and its subdomains.
            Website Protection applies in the browser where you install Resolve.
          </p>
        </Section>
        <Section title="AI Blur and Focus Mode">
          <p>
            Website Protection works independently of AI Blur and Focus Mode. AI Blur checks
            supported images and video frames on your device, including media on pages you can
            visit. Focus Mode temporarily blocks common distractions and websites you choose during
            a timed session. See the <Link href="/tutorial">setup and usage guide</Link> or read the{' '}
            <Link href="/privacy">privacy policy</Link>.
          </p>
        </Section>
        <Section title="A practical aid for Christian self-discipline">
          <p>
            Resolve helps believers take their thoughts captive and walk in greater faithfulness to
            Christ. We encourage you to participate faithfully in a sound local church where
            pastors, elders and fellow members can know and care for you. Read more about{' '}
            <Link href="/about#purpose">why Resolve exists</Link>.
          </p>
          <p>
            <Link href="/downloads">Download Resolve free</Link>
          </p>
        </Section>
      </div>
    </>
  );
}
