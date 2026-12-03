/**
 * Resolve — Take every thought captive.
 * Copyright © Jervil Angelo De Leon. All rights reserved.
 * Proprietary source code. Unauthorized copying, modification, or distribution is prohibited.
 * See LICENSE for terms and applicable exceptions.
 */

import type { Metadata } from 'next';
import Link from 'next/link';
import { BrowserMark, DownloadIcon } from '@/components/icons';
import { PageHero } from '@/components/prose-page';
import { Button } from '@/components/ui/button';
import { type LatestRelease, latestRelease } from '@/lib/releases';
import { RELEASES_URL } from '@/lib/site';
import { cn } from '@/lib/utils';
import { pageMetadata } from '@/lib/seo';

export const metadata: Metadata = pageMetadata({
  path: '/downloads',
  title: 'Download the Free Resolve Browser Extension',
  description:
    'Download Resolve for desktop Chrome, Edge and Brave, or try the temporary Firefox build. Free website protection powered by BantayDNS.',
});

type BrowserId = 'chrome' | 'edge' | 'brave' | 'firefox';

const BROWSERS: { id: BrowserId; name: string; extensionsPage: string | null }[] = [
  { id: 'chrome', name: 'Google Chrome', extensionsPage: 'chrome://extensions' },
  { id: 'edge', name: 'Microsoft Edge', extensionsPage: 'edge://extensions' },
  { id: 'brave', name: 'Brave', extensionsPage: 'brave://extensions' },
  { id: 'firefox', name: 'Mozilla Firefox', extensionsPage: null },
];

function size(bytes: number) {
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

function BrowserCard({
  browser,
  build,
}: {
  browser: (typeof BROWSERS)[number];
  build: LatestRelease['chromium'];
}) {
  const available = build !== null;
  return (
    <li className="bg-card flex flex-col rounded-2xl border p-6">
      <div className="flex items-center justify-between gap-3">
        <span className="flex items-center gap-3">
          <span className="bg-muted grid size-11 place-items-center rounded-xl">
            <BrowserMark browser={browser.id} width={24} height={24} />
          </span>
          <span className="font-semibold">{browser.name}</span>
        </span>
        <span
          className={cn(
            'rounded-full px-2.5 py-0.5 text-xs font-medium',
            available
              ? 'bg-emerald-100 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-200'
              : 'bg-muted text-muted-foreground',
          )}
        >
          {available
            ? browser.id === 'firefox'
              ? 'Temporary install'
              : 'Available'
            : 'Unavailable'}
        </span>
      </div>
      {available ? (
        <>
          <ol className="text-muted-foreground mt-5 list-decimal space-y-1.5 pl-5 text-sm">
            {browser.extensionsPage ? (
              <>
                <li>
                  Download and unzip the file into a folder you will keep (your browser runs Resolve
                  from it). If upgrading an unpacked copy, replace the files in its existing folder
                  and reload Resolve.
                </li>
                <li>
                  Open <code className="text-foreground">{browser.extensionsPage}</code> and turn on
                  Developer mode.
                </li>
                <li>
                  Choose “Load unpacked” and select the unzipped folder (the one that contains
                  manifest.json).
                </li>
              </>
            ) : (
              <>
                <li>Download the file.</li>
                <li>
                  Open{' '}
                  <code className="text-foreground">about:debugging#/runtime/this-firefox</code>.
                </li>
                <li>Choose “Load Temporary Add-on” and select the file.</li>
                <li>
                  Website Protection and Focus Mode are available. AI Blur requires a Chromium
                  browser. Firefox removes the temporary add-on when it restarts.
                </li>
              </>
            )}
          </ol>
          <Button asChild className="mt-6 self-start">
            <a href={build.url}>
              <DownloadIcon />
              Download ({size(build.size)})
            </a>
          </Button>
        </>
      ) : (
        <p className="text-muted-foreground mt-5 text-sm">
          Check GitHub Releases for downloads for this browser.
        </p>
      )}
    </li>
  );
}

export default async function DownloadsPage() {
  const lookup = await latestRelease();
  const release = lookup.state === 'ok' ? lookup.release : null;

  return (
    <>
      <PageHero
        wide
        title="Download Resolve"
        intro={
          <>
            <p>
              Resolve is free and works without an account. Install the desktop extension in Chrome,
              Edge or Brave for all three features, or load the temporary Firefox build for Website
              Protection and Focus Mode.
            </p>
            <p className="mt-4">
              <Link
                href="/tutorial#install"
                className="text-foreground underline underline-offset-4"
              >
                Step-by-step install guide with screenshots
              </Link>
            </p>
          </>
        }
      />
      <div className="mx-auto max-w-6xl space-y-10 px-5 py-14 sm:px-8">
        <section
          aria-labelledby="release"
          className="bg-card flex flex-wrap items-center justify-between gap-4 rounded-2xl border p-6"
        >
          {release ? (
            <div>
              <h2 id="release" className="text-lg font-semibold">
                Version {release.version}
              </h2>
              <p className="text-muted-foreground text-sm">
                {release.publishedAt
                  ? `Released ${new Date(release.publishedAt).toLocaleDateString('en', { dateStyle: 'long' })}`
                  : 'Latest stable release'}
              </p>
            </div>
          ) : (
            <div>
              <h2 id="release" className="text-lg font-semibold">
                {lookup.state === 'unavailable'
                  ? 'Release information is unavailable right now'
                  : 'No public release yet'}
              </h2>
              <p className="text-muted-foreground text-sm">
                {lookup.state === 'unavailable'
                  ? 'Please try again later, or check the releases page.'
                  : 'There is no published release to download right now. Please check back soon.'}
              </p>
            </div>
          )}
          <a
            href={release?.url ?? RELEASES_URL}
            className="text-sm font-medium underline underline-offset-4"
          >
            All releases on GitHub
          </a>
        </section>

        <section aria-labelledby="browsers">
          <h2 id="browsers" className="mb-5 text-xl font-semibold">
            Browsers
          </h2>
          <ul className="grid gap-4 md:grid-cols-2">
            {BROWSERS.map((browser) => (
              <BrowserCard
                key={browser.id}
                browser={browser}
                build={
                  browser.id === 'firefox'
                    ? (release?.firefox ?? null)
                    : (release?.chromium ?? null)
                }
              />
            ))}
          </ul>
          <p className="text-muted-foreground mt-5 text-sm">
            Resolve is distributed directly from this website and GitHub Releases, not a browser
            store, so your browser installs it with Developer mode. After installing, pin it to the
            toolbar and open its popup. Next:{' '}
            <Link href="/tutorial#install" className="underline underline-offset-4">
              the step-by-step tutorial
            </Link>
            .
          </p>
        </section>

        <section aria-labelledby="permissions" className="max-w-3xl">
          <h2 id="permissions" className="mb-4 text-xl font-semibold">
            Permissions, in plain language
          </h2>
          <ul className="space-y-3 leading-relaxed">
            <li>
              Website blocking permissions let your browser apply the bundled BantayDNS rules and
              temporary Focus Mode restrictions locally.
            </li>
            <li>
              Site access lets Resolve show its block page and lets AI Blur read supported media on
              Chromium browsers. Your browser lets you manage this access.
            </li>
            <li>
              Your browser’s alarms let Resolve end Focus sessions and check for public BantayDNS
              updates.
            </li>
          </ul>
          <p className="text-muted-foreground mt-4 text-sm">
            More detail in the{' '}
            <Link href="/privacy" className="underline underline-offset-4">
              privacy policy
            </Link>
            .
          </p>
        </section>
      </div>
    </>
  );
}
