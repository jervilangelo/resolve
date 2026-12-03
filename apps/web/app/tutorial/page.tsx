/**
 * Resolve — Take every thought captive.
 * Copyright © Jervil Angelo De Leon. All rights reserved.
 * Proprietary source code. Unauthorized copying, modification, or distribution is prohibited.
 * See LICENSE for terms and applicable exceptions.
 */

import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { Reveal } from '@/components/landing/reveal';
import { Button } from '@/components/ui/button';
import { CONTACT_EMAIL } from '@/lib/site';
import { pageMetadata } from '@/lib/seo';

export const metadata: Metadata = pageMetadata({
  path: '/tutorial',
  title: 'Tutorial: install and use Resolve',
  description:
    'Install Resolve, check BantayDNS Website Protection, adjust on-device AI Blur, and use the Focus timer. Includes browser setup and troubleshooting.',
});

const SECTIONS = [
  { id: 'get', title: 'Get Resolve' },
  { id: 'install', title: 'Install the extension' },
  { id: 'protection', title: 'Check Website Protection' },
  { id: 'blurring', title: 'Blur sensitive images' },
  { id: 'focus', title: 'Use Focus Mode' },
  { id: 'help', title: 'Fix common problems' },
] as const;

type SectionId = (typeof SECTIONS)[number]['id'];

function Section({ id, children }: { id: SectionId; children: ReactNode }) {
  const title = SECTIONS.find((s) => s.id === id)?.title ?? '';
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="scroll-mt-24 py-14 sm:py-20">
      <h2 id={`${id}-title`} className="font-display text-3xl leading-tight sm:text-4xl">
        {title}
      </h2>
      <div className="mt-6 space-y-6 text-base leading-relaxed sm:text-lg [&_li]:max-w-[68ch] [&_p]:max-w-[68ch]">
        {children}
      </div>
    </section>
  );
}

/** Numbered steps; the order is carried by a real ordered list. */
function Steps({ children }: { children: ReactNode }) {
  return (
    <ol className="marker:text-muted-foreground list-decimal space-y-3 pl-6 marker:font-semibold">
      {children}
    </ol>
  );
}

function Shot({
  src,
  width,
  height,
  alt,
  caption,
  narrow = false,
}: {
  src: string;
  width: number;
  height: number;
  alt: string;
  caption: ReactNode;
  narrow?: boolean;
}) {
  return (
    <figure data-reveal className={narrow ? 'max-w-[20rem]' : undefined}>
      <div className="bg-muted overflow-hidden rounded-2xl p-2 sm:p-3">
        <Image
          src={`/tutorial/${src}`}
          alt={alt}
          width={width}
          height={height}
          sizes={narrow ? '320px' : '(min-width: 1024px) 720px, 100vw'}
          className="h-auto w-full rounded-xl"
        />
      </div>
      <figcaption className="text-muted-foreground mt-3 text-sm leading-relaxed">
        {caption}
      </figcaption>
    </figure>
  );
}

/** What the person should see once a step worked. */
function Expect({ children }: { children: ReactNode }) {
  return (
    <p className="bg-muted/60 rounded-2xl px-5 py-4 text-base">
      <span className="font-semibold">You should see: </span>
      {children}
    </p>
  );
}

function Note({ children }: { children: ReactNode }) {
  return <p className="text-muted-foreground text-base">{children}</p>;
}

const b = (text: string) => <strong className="font-semibold">{text}</strong>;

export default function TutorialPage() {
  return (
    <>
      <Reveal />
      <div className="bg-muted/40">
        <div className="mx-auto max-w-6xl px-5 py-14 sm:px-8 sm:py-20">
          <h1 className="font-display text-4xl leading-tight sm:text-6xl lg:text-7xl">
            How to use Resolve
          </h1>
          <p className="text-muted-foreground mt-5 max-w-2xl text-lg leading-relaxed sm:text-xl">
            Install Resolve, check BantayDNS website protection, and set up AI Blur and Focus Mode.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button asChild size="lg">
              <Link href="/downloads">Download Resolve</Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <a href="#install">Start with installing</a>
            </Button>
          </div>
        </div>
      </div>

      <div className="mx-auto grid max-w-6xl gap-10 px-5 sm:px-8 lg:grid-cols-[15rem_1fr] lg:gap-16">
        <nav aria-label="Tutorial sections" className="pt-10 lg:pt-20">
          <div className="lg:sticky lg:top-24">
            <h2 className="text-sm font-semibold">On this page</h2>
            <ol className="mt-3 grid gap-1 text-sm sm:grid-cols-2 lg:grid-cols-1">
              {SECTIONS.map((s) => (
                <li key={s.id}>
                  <a
                    href={`#${s.id}`}
                    className="text-muted-foreground hover:text-foreground hover:bg-muted block rounded-lg px-2 py-1.5 transition-colors"
                  >
                    {s.title}
                  </a>
                </li>
              ))}
            </ol>
          </div>
        </nav>

        <article className="max-w-3xl pb-20">
          <Section id="get">
            <p>
              Resolve is a free Christian {b('browser extension')} with BantayDNS Website
              Protection, on-device AI Blur and a Focus timer.
            </p>
            <ul className="list-disc space-y-2 pl-6">
              <li>
                Works on a computer in {b('Google Chrome')}, {b('Microsoft Edge')} and {b('Brave')}.
              </li>
              <li>
                Firefox supports Website Protection and Focus Mode through a temporary desktop
                installation. The{' '}
                <Link href="/downloads#browsers" className="underline underline-offset-4">
                  downloads page
                </Link>{' '}
                has Firefox instructions. AI Blur requires a Chromium browser.
              </li>
              <li>
                Resolve is not in a browser store. It is distributed directly from the{' '}
                <Link href="/downloads" className="underline underline-offset-4">
                  Download page
                </Link>{' '}
                and from Resolve’s GitHub Releases.
              </li>
            </ul>
          </Section>

          <Section id="install">
            <Steps>
              <li>
                On the{' '}
                <Link href="/downloads" className="underline underline-offset-4">
                  Download page
                </Link>
                , choose {b('Download')} under your browser. A file named like{' '}
                <span className="font-medium">resolve-(version)-chrome.zip</span> is saved to your
                Downloads folder.
              </li>
              <li>
                Unzip it: right-click the file and choose {b('Extract All')} (Windows) or
                double-click it (Mac). Move the new folder somewhere you will keep, such as
                Documents. The browser loads Resolve from this folder, so do not delete it later.
              </li>
              <li>
                Open your browser’s extensions page by typing its address into the address bar:{' '}
                {b('chrome://extensions')}, {b('edge://extensions')} or {b('brave://extensions')}.
              </li>
              <li>
                Turn on {b('Developer mode')} (top right in Chrome and Brave, left side in Edge).
              </li>
              <li>
                Choose {b('Load unpacked')}, then select the unzipped folder (the one that contains
                a file named manifest.json) and confirm.
              </li>
            </Steps>
            <Shot
              src="extensions-page.png"
              width={1100}
              height={640}
              alt="The Chrome extensions page with Developer mode switched on, the Load unpacked button at the top left, and the Resolve card switched on."
              caption="After Load unpacked, Resolve appears on the extensions page, switched on."
            />
            <Expect>
              a card named {b('Resolve')} with its version number and its switch turned on.
            </Expect>
            <h3 className="pt-2 text-xl font-semibold">Pin it to the toolbar</h3>
            <p>
              New extensions are often hidden in a menu. Pinning keeps Resolve’s icon next to the
              address bar so you can open it with one click.
            </p>
            <ul className="list-disc space-y-2 pl-6">
              <li>
                {b('Chrome and Brave:')} select the puzzle-piece {b('Extensions')} button to the
                right of the address bar, then the pin next to {b('Resolve')}.
              </li>
              <li>
                {b('Edge:')} select the puzzle-piece {b('Extensions')} button, then the eye icon
                next to {b('Resolve')} ({b('Show in toolbar')}).
              </li>
            </ul>
            <p>
              Select the Resolve icon to open its {b('popup')}, the small window used throughout
              this guide. Its {b('Settings')} button at the bottom opens the full settings page.
            </p>
            <Note>
              Updating later: download the new version, replace the contents of your Resolve folder
              with the new files, then press the reload arrow on Resolve’s card on the extensions
              page. Your settings are kept.
            </Note>
          </Section>

          <Section id="protection">
            <p>
              Website Protection is enabled by default. Open the popup and check Website Protection
              for the active BantayDNS dataset version and enforced hostname count. This covers
              listed pornography and gambling websites independently of Focus Mode.
            </p>
            <p>
              <Link href="/website-protection" className="underline underline-offset-4">
                See how BantayDNS blocking and automatic updates work
              </Link>
              .
            </p>
            <Shot
              narrow
              src="protection-popup.png"
              width={320}
              height={742}
              alt="Resolve popup showing the enforced hostname count and active BantayDNS dataset, followed by Focus Mode and AI Blur."
              caption="The popup shows the dataset active in this installation."
            />
          </Section>

          <Section id="blurring">
            <p>
              AI Blur is enabled by default on supported Chromium browsers when Resolve has site
              access. A bundled model checks supported images and video frames on your computer,
              where potentially explicit media can be blurred.
            </p>
            <Steps>
              <li>
                Open {b('Settings')} from the popup and find {b('AI Blur')}.
              </li>
              <li>
                If AI Blur reports that site access is needed, check Resolve’s site permissions in
                your browser’s extension settings.
              </li>
              <li>
                Choose a {b('Sensitivity')}: {b('Strict')}, {b('Balanced')} (recommended) or{' '}
                {b('Relaxed')}.
              </li>
            </Steps>
            <p>
              What you will see: images start blurred and clear within a moment once they are
              checked. Anything judged explicit stays blurred. Some videos and images do not let
              extensions read them; under {b('Media that can’t be checked')} you decide whether they
              stay blurred (safer) or are shown.
            </p>
            <Note>
              The model makes mistakes in both directions. If too much or too little is blurred,
              change the sensitivity.
            </Note>
          </Section>

          <Section id="focus">
            <p>
              To add your own websites, open Settings in the Resolve popup. Enter hostnames under
              Custom websites and select Save websites before starting your session.
            </p>
            <p>
              Focus Mode is a personal timer that blocks distracting websites for a set time. It
              stays in your browser and needs no account.
            </p>
            <Steps>
              <li>
                In the popup, under {b('Focus Mode')}, choose a duration: {b('15')}, {b('25')},{' '}
                {b('30')}, {b('45')}, {b('60')} minutes, or {b('Custom')} (5 to 240).
              </li>
              <li>
                Facebook, Instagram, X, TikTok and Reddit are always included. Optionally also
                select {b('YouTube')}, {b('Netflix')} or {b('Twitch')}.
              </li>
              <li>
                Choose {b('Start Focus')}. Site access lets Resolve show its Focus page when it
                blocks a navigation.
              </li>
            </Steps>
            <div className="grid items-start gap-6 sm:grid-cols-[20rem_1fr]">
              <Shot
                narrow
                src="focus-running.png"
                width={262}
                height={212}
                alt="The Focus Mode panel while running: the On badge, a large countdown, a progress bar, 5 sites blocked, the end time, and an End early link."
                caption="A running session shows the time left and when it ends."
              />
              <div className="space-y-4">
                <p>
                  {b('When the timer ends,')} Focus Mode turns off by itself, even if the popup is
                  closed or the computer slept, and the websites open normally again.
                </p>
                <p>
                  {b('Emergency exit.')} To stop early, choose {b('End early')} and type exactly{' '}
                  <span className="font-medium">Yes, this is an emergency.</span> (pasting is turned
                  off), then {b('Continue')}. A last question asks if you are sure: choose{' '}
                  {b('Yes — End Focus Mode')}, or {b('No — Keep Focusing')}.
                </p>
              </div>
            </div>
            <figure>
              <video
                controls
                preload="none"
                playsInline
                poster="/tutorial/focus-mode-poster.jpg"
                width={720}
                height={624}
                className="bg-muted h-auto w-full max-w-[30rem] rounded-2xl"
                aria-describedby="focus-video-steps"
              >
                <source src="/tutorial/focus-mode.mp4" type="video/mp4" />
                <track
                  kind="captions"
                  src="/tutorial/focus-mode.vtt"
                  srcLang="en"
                  label="English"
                  default
                />
              </video>
              <figcaption
                id="focus-video-steps"
                className="text-muted-foreground mt-3 text-sm leading-relaxed"
              >
                Video, 14 seconds, no sound: choose 15 minutes and Start Focus; the countdown
                starts; End early, type the phrase, Continue; Yes — End Focus Mode; Focus Mode is
                off again.
              </figcaption>
            </figure>
            <Note>BantayDNS Website Protection stays active when the Focus timer ends.</Note>
          </Section>

          <Section id="help">
            <dl className="space-y-6">
              {[
                [
                  'I can’t find the Resolve icon.',
                  'Select the puzzle-piece Extensions button next to the address bar and pin Resolve (Edge: Show in toolbar). If Resolve is not listed, open your browser’s extensions page and check that it is installed and switched on.',
                ],
                [
                  'Resolve disappeared or shows an error on the extensions page.',
                  'The folder it was loaded from was moved or deleted. Unzip the download again into a folder you will keep, then choose Load unpacked again.',
                ],
                [
                  'My browser asks whether to turn off developer-mode extensions.',
                  'Because Resolve is installed with Load unpacked, some browsers show this reminder. Keep the extensions on: turning them off disables Resolve until you switch it back on from the extensions page.',
                ],
                [
                  'The popup says it cannot reach the background service.',
                  'Press the reload arrow on Resolve’s card on the extensions page, then reopen the popup.',
                ],
                [
                  'I see the browser’s own blocked page, not Resolve’s.',
                  'The website is blocked either way. Check Resolve’s site access in your browser’s extension settings if you want to see Resolve’s block page.',
                ],
              ].map(([q, a]) => (
                <div key={q} className="bg-muted/50 rounded-2xl p-5 sm:p-6">
                  <dt className="font-semibold">{q}</dt>
                  <dd className="text-muted-foreground mt-2">{a}</dd>
                </div>
              ))}
            </dl>
            <p>
              Still stuck? Read the{' '}
              <Link href="/faq" className="underline underline-offset-4">
                FAQ
              </Link>{' '}
              or email{' '}
              <a href={`mailto:${CONTACT_EMAIL}`} className="underline underline-offset-4">
                {CONTACT_EMAIL}
              </a>
              .
            </p>
          </Section>
        </article>
      </div>
    </>
  );
}
