/**
 * Resolve — Take every thought captive.
 * Copyright © Jervil Angelo De Leon. All rights reserved.
 * Proprietary source code. Unauthorized copying, modification, or distribution is prohibited.
 * See LICENSE for terms and applicable exceptions.
 */

import Image from 'next/image';
import Link from 'next/link';
import type { CSSProperties, ReactNode } from 'react';
import { FaqList } from '@/components/faq-list';
import {
  ArrowRightIcon,
  BrowserMark,
  CheckIcon,
  DownloadIcon,
  EyeOffIcon,
  HeartIcon,
  ShieldIcon,
  TimerIcon,
} from '@/components/icons';
import { Reveal } from '@/components/landing/reveal';
import { Button } from '@/components/ui/button';
import { FAQ } from '@/lib/faq';
import { latestRelease, type LatestRelease } from '@/lib/releases';
import {
  PRODUCT_NAME,
  SITE_DESCRIPTION,
  SITE_NAME,
  SITE_TITLE,
  absoluteUrl,
  pageMetadata,
} from '@/lib/seo';

export const metadata = pageMetadata({
  path: '/',
  title: SITE_TITLE,
  description: SITE_DESCRIPTION,
  absoluteTitle: true,
});

/** Structured data that restates what the page shows: the site's name and the free extension. */
function structuredData(release: LatestRelease | null): string {
  const url = absoluteUrl('/');
  return JSON.stringify([
    {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: SITE_NAME,
      alternateName: PRODUCT_NAME,
      url,
    },
    {
      '@context': 'https://schema.org',
      '@type': 'SoftwareApplication',
      name: SITE_NAME,
      alternateName: PRODUCT_NAME,
      description: SITE_DESCRIPTION,
      url,
      applicationCategory: 'BrowserApplication',
      operatingSystem: 'Windows, macOS, Linux, ChromeOS',
      browserRequirements:
        'Desktop Chrome, Edge or Brave. Firefox temporary build available with limited features.',
      softwareVersion: release?.version,
      featureList: ['BantayDNS website protection', 'On-device AI Blur', 'Focus Mode'],
      downloadUrl: absoluteUrl('/downloads'),
      isAccessibleForFree: true,
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
      author: {
        '@type': 'Person',
        '@id': 'https://jervilangelo.online/#person',
        name: 'Jervil Angelo De Leon',
        url: 'https://jervilangelo.online',
      },
    },
  ]).replace(/</g, '\\u003c');
}

const WRAP = 'mx-auto w-full max-w-6xl px-5 sm:px-8';
const delay = (ms: number) => ({ ['--rs-delay' as string]: `${String(ms)}ms` }) as CSSProperties;

const FEATURES: {
  icon: ReactNode;
  title: string;
  text: string;
  points: string[];
  link?: { href: string; label: string };
}[] = [
  {
    icon: <ShieldIcon width={22} height={22} />,
    title: 'Website Protection',
    text: 'BantayDNS blocks listed pornography and online gambling websites in the Philippines and around the world.',
    points: ['Enabled by default', 'Maintained domain lists', 'Works offline with installed rules'],
    link: { href: '/website-protection', label: 'How BantayDNS protection works' },
  },
  {
    icon: <EyeOffIcon width={22} height={22} />,
    title: 'AI Blur',
    text: 'A model on your device identifies and blurs potentially explicit images and supported video frames.',
    points: [
      'Media stays on your device',
      'Three sensitivity levels',
      'Available on Chrome, Edge and Brave',
    ],
    link: { href: '/tutorial#blurring', label: 'How AI Blur works' },
  },
  {
    icon: <TimerIcon width={22} height={22} />,
    title: 'Focus Mode',
    text: 'Temporarily block distracting websites while you study, work, or read. The sites become available again when your Focus session ends.',
    points: ['5 to 240 minutes', 'Works without an account', 'Custom website list'],
    link: { href: '/tutorial#focus', label: 'How Focus Mode works' },
  },
];

const STEPS = [
  {
    title: 'Install the extension',
    text: 'Download Resolve for your desktop browser. The bundled BantayDNS website protection is enabled by default.',
  },
  {
    title: 'Check your protection',
    text: 'Open the popup to see the active BantayDNS dataset and adjust AI Blur sensitivity on Chromium browsers.',
  },
  {
    title: 'Start a Focus session',
    text: 'Choose your distractions and a timer. Resolve lifts the blocks when your session ends.',
  },
];

const BROWSERS = [
  { id: 'chrome', name: 'Chrome' },
  { id: 'edge', name: 'Edge' },
  { id: 'brave', name: 'Brave' },
  { id: 'firefox', name: 'Firefox (temporary install)' },
] as const;

export default async function HomePage() {
  const lookup = await latestRelease();
  const release = lookup.state === 'ok' ? lookup.release : null;
  const faq = FAQ.flatMap((s) => s.items).filter((i) =>
    [
      'What does Resolve do?',
      'Does the timer survive a browser restart?',
      'Are my images uploaded to be checked?',
      'Which browsers are supported?',
    ].includes(i.q),
  );

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: structuredData(release) }}
      />
      <Reveal />

      <section aria-labelledby="hero-title" className="relative overflow-hidden">
        <div className={`${WRAP} py-20 text-center sm:py-28`}>
          <div className="mx-auto max-w-3xl">
            <div>
              <span aria-hidden="true">
                {(['light', 'dark'] as const).map((theme) => (
                  <Image
                    key={theme}
                    src={`/brand/horizontal-${theme}.svg`}
                    alt=""
                    width={741}
                    height={193}
                    priority
                    className={`mx-auto h-auto w-[min(78vw,34rem)] ${theme === 'light' ? 'rs-only-light' : 'rs-only-dark'}`}
                  />
                ))}
              </span>
            </div>
            <div>
              <h1 id="hero-title" className="font-display mt-6 text-4xl leading-tight sm:text-5xl">
                Take every thought captive
              </h1>
              <p className="text-muted-foreground mx-auto mt-4 max-w-2xl text-lg leading-relaxed sm:text-xl">
                Resolve is a free Christian browser extension for intentional browsing. Block listed
                pornography and gambling sites, blur potentially explicit media on your device, and
                set time aside to focus.
              </p>
              <div className="mt-10 flex flex-wrap justify-center gap-3">
                <Button asChild size="lg" className="h-12 px-6 text-[15px]">
                  <Link href="/downloads">
                    <DownloadIcon /> Download free
                  </Link>
                </Button>
                <Button asChild size="lg" variant="outline" className="h-12 px-6 text-[15px]">
                  <Link href="/tutorial">See how it works</Link>
                </Button>
              </div>
              <p className="text-muted-foreground mt-6 text-sm">
                No account required · Chrome, Edge and Brave on desktop
              </p>
            </div>
          </div>
        </div>
      </section>

      <section aria-labelledby="mission-title" className="border-t">
        <div className={`${WRAP} grid gap-6 py-14 lg:grid-cols-[1fr_1.7fr]`}>
          <h2 id="mission-title" className="font-display text-3xl leading-tight">
            Faithfulness to Christ online
          </h2>
          <div className="text-muted-foreground max-w-2xl space-y-4 leading-relaxed">
            <p>
              Resolve serves believers who want to exercise biblical self-discipline where
              temptation can be private, persistent, and difficult to resist.
            </p>
            <p>
              God gives the local church and the fellowship of believers for encouragement and care
              (Hebrews 3:12–13, Galatians 6:1–2, James 5:16). We encourage believers to join and
              participate faithfully in a sound local church, where pastors, elders, and fellow
              members can know and care for them.
            </p>
            <p>
              Resolve is a supporting tool. Membership, discipleship, pastoral oversight,
              fellowship, and accountability belong in the life of the local church.
            </p>
            <Link
              href="/about#purpose"
              className="text-foreground font-medium underline underline-offset-4"
            >
              Why Resolve exists
            </Link>
          </div>
        </div>
      </section>

      <section
        id="features"
        aria-labelledby="features-title"
        className="bg-muted/40 scroll-mt-20 border-y"
      >
        <div className={`${WRAP} py-20 sm:py-24`}>
          <div className="max-w-2xl" data-reveal>
            <h2 id="features-title" className="font-display text-3xl leading-tight sm:text-4xl">
              Website blocking, AI Blur, and Focus Mode
            </h2>
            <p className="text-muted-foreground mt-4 text-lg">
              Set boundaries for the sites you visit, the media you see, and the time you spend
              online.
            </p>
          </div>
          <ul className="mt-12 grid gap-5 md:grid-cols-3">
            {FEATURES.map((f, i) => (
              <li
                key={f.title}
                data-reveal
                style={delay(i * 80)}
                className="bg-card hover:border-foreground/20 flex flex-col rounded-2xl border p-7 transition-[border-color,transform] hover:-translate-y-0.5"
              >
                <div className="bg-muted mb-6 grid size-11 place-items-center rounded-xl">
                  {f.icon}
                </div>
                <h3 className="text-lg font-semibold">{f.title}</h3>
                <p className="text-muted-foreground mt-2 leading-relaxed">{f.text}</p>
                <ul className="mt-6 space-y-2 border-t pt-5 text-sm">
                  {f.points.map((point) => (
                    <li key={point} className="flex items-center gap-2.5">
                      <CheckIcon
                        width={16}
                        height={16}
                        className="text-emerald-700 dark:text-emerald-400"
                      />
                      {point}
                    </li>
                  ))}
                </ul>
                {f.link && (
                  <Link
                    href={f.link.href}
                    className="mt-5 inline-flex items-center gap-1.5 text-sm font-medium underline-offset-4 hover:underline"
                  >
                    {f.link.label}
                    <ArrowRightIcon width={14} height={14} />
                  </Link>
                )}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section aria-labelledby="how-title" className={`${WRAP} py-20 sm:py-24`}>
        <div className="grid gap-12 lg:grid-cols-[1fr_1.4fr] lg:gap-16">
          <div data-reveal>
            <h2 id="how-title" className="font-display text-3xl leading-tight sm:text-4xl">
              Set up in minutes
            </h2>
            <p className="text-muted-foreground mt-4 text-lg">
              Open Resolve from your browser toolbar to get started.
            </p>
            <Button asChild className="mt-8">
              <Link href="/tutorial#install">Follow the install guide</Link>
            </Button>
          </div>
          <ol className="space-y-4">
            {STEPS.map((step, i) => (
              <li
                key={step.title}
                data-reveal
                style={delay(i * 80)}
                className="bg-card flex gap-5 rounded-2xl border p-6"
              >
                <span className="bg-primary text-primary-foreground grid size-9 shrink-0 place-items-center rounded-full text-sm font-semibold tabular-nums">
                  {i + 1}
                </span>
                <div>
                  <h3 className="font-semibold">{step.title}</h3>
                  <p className="text-muted-foreground mt-1">{step.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section aria-labelledby="privacy-title" className="bg-slate-950 text-slate-50">
        <div className={`${WRAP} grid gap-10 py-20 sm:py-24 lg:grid-cols-2 lg:items-center`}>
          <div data-reveal>
            <h2 id="privacy-title" className="font-display text-3xl leading-tight sm:text-4xl">
              Private by design
            </h2>
            <p className="mt-4 text-lg text-slate-300">
              AI Blur checks images locally. Focus settings and session deadlines stay in this
              browser.
            </p>
            <Link
              href="/privacy"
              className="mt-6 inline-block text-sm font-medium underline underline-offset-4"
            >
              Read the privacy policy
            </Link>
          </div>
          <ul className="grid gap-3 sm:grid-cols-2">
            {[
              ['AI on your device', 'The model is included in the extension.'],
              ['Local settings', 'Your preferences and timer stay in this browser.'],
            ].map(([title, text], i) => (
              <li
                key={title}
                data-reveal
                style={delay(i * 60)}
                className="rounded-2xl bg-slate-900 p-5"
              >
                <p className="font-semibold">{title}</p>
                <p className="mt-1 text-sm text-slate-300">{text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section aria-labelledby="download-title" className={`${WRAP} py-20 sm:py-24`}>
        <div className="bg-muted/50 flex flex-col gap-8 rounded-3xl p-8 sm:p-12 lg:flex-row lg:items-center lg:justify-between">
          <div data-reveal>
            <h2 id="download-title" className="font-display text-3xl leading-tight">
              Get the extension
            </h2>
            <ul className="mt-5 flex flex-wrap gap-x-6 gap-y-3">
              {BROWSERS.map((b) => (
                <li key={b.id} className="text-muted-foreground flex items-center gap-2 text-sm">
                  <BrowserMark browser={b.id} />
                  {b.name}
                </li>
              ))}
            </ul>
          </div>
          <Button asChild size="lg" className="h-12 self-start px-6 lg:self-auto">
            <Link href="/downloads">
              <DownloadIcon />
              Go to downloads
            </Link>
          </Button>
        </div>
      </section>

      <section aria-labelledby="faq-title" className={`${WRAP} pb-20 sm:pb-24`}>
        <div className="grid gap-10 lg:grid-cols-[1fr_1.6fr]">
          <div data-reveal>
            <h2 id="faq-title" className="font-display text-3xl leading-tight">
              Common questions
            </h2>
            <Link
              href="/faq"
              className="mt-4 inline-flex items-center gap-2 text-sm font-medium underline underline-offset-4"
            >
              All questions
              <ArrowRightIcon width={16} height={16} />
            </Link>
          </div>
          <FaqList items={faq} name="home-faq" />
        </div>
      </section>

      <section aria-labelledby="support-title" className="border-t">
        <div
          className={`${WRAP} flex flex-col gap-6 py-16 sm:flex-row sm:items-center sm:justify-between`}
        >
          <div className="flex gap-4">
            <span className="bg-muted grid size-11 shrink-0 place-items-center rounded-xl">
              <HeartIcon width={22} height={22} />
            </span>
            <div>
              <h2 id="support-title" className="text-lg font-semibold">
                Free, and kept running by one person
              </h2>
              <p className="text-muted-foreground mt-1">
                If Resolve helps you, a voluntary donation helps keep it available.
              </p>
            </div>
          </div>
          <Button asChild variant="outline" className="self-start sm:self-auto">
            <Link href="/support">Support Resolve</Link>
          </Button>
        </div>
      </section>
    </>
  );
}
