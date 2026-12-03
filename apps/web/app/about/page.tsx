/**
 * Resolve — Take every thought captive.
 * Copyright © Jervil Angelo De Leon. All rights reserved.
 * Proprietary source code. Unauthorized copying, modification, or distribution is prohibited.
 * See LICENSE for terms and applicable exceptions.
 */

import type { Metadata } from 'next';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { EyeOffIcon, LockIcon, ShieldIcon, TimerIcon } from '@/components/icons';
import { PageHero } from '@/components/prose-page';
import { pageMetadata } from '@/lib/seo';

export const metadata: Metadata = pageMetadata({
  path: '/about',
  title: 'About Resolve',
  description:
    'Why Resolve helps believers take their thoughts captive and how digital discipline fits within the care of a sound local church.',
});

function Prose({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section
      aria-labelledby={id}
      className="grid gap-6 border-t py-14 first:border-t-0 first:pt-0 lg:grid-cols-[1fr_2fr] lg:gap-16"
    >
      <h2 id={id} className="font-display text-2xl leading-tight sm:text-3xl">
        {title}
      </h2>
      <div className="max-w-[65ch] space-y-5 text-lg leading-relaxed">{children}</div>
    </section>
  );
}

/** A Scripture reference, kept together and set apart in the text. */
function Ref({ children }: { children: ReactNode }) {
  return <span className="text-muted-foreground">({children})</span>;
}

function Feature({
  icon,
  title,
  children,
}: {
  icon: ReactNode;
  title: string;
  children: ReactNode;
}) {
  return (
    <section className="bg-card rounded-2xl border p-6 sm:p-8">
      <div className="bg-muted mb-5 grid size-11 place-items-center rounded-xl">{icon}</div>
      <h3 className="text-xl font-semibold">{title}</h3>
      <ul className="text-muted-foreground mt-4 space-y-2.5 leading-relaxed">{children}</ul>
    </section>
  );
}

export default function AboutPage() {
  return (
    <>
      <PageHero
        wide
        title="About Resolve"
        intro={
          <p>
            Resolve is a free Christian browser extension for digital discipline. It helps believers
            set practical online boundaries with BantayDNS Website Protection, on-device AI Blur,
            and a Focus timer.
          </p>
        }
      />
      <div className="mx-auto max-w-6xl px-5 pt-14 sm:px-8">
        <Prose id="purpose" title="Why Resolve exists">
          <p>
            Resolve is being designed for believers who desire to take their thoughts captive and
            walk in greater faithfulness to Christ, especially in the digital spaces where
            temptation can be private, persistent, and difficult to resist.
          </p>
          <p>
            God has given the local church and the fellowship of believers as means of encouragement
            and care <Ref>Hebrews 3:12–13; Galatians 6:1–2; James 5:16</Ref>.
          </p>
          <p>
            We encourage every believer to join, participate faithfully in, and be accountable
            within a sound local church, where pastors, elders, and fellow members can know and care
            for them personally.
          </p>
          <p className="bg-muted/50 rounded-2xl p-5 font-medium">
            Resolve is only a supporting tool, never a replacement for membership, discipleship,
            pastoral oversight, fellowship, or accountability in the local church.
          </p>
          <p>
            Accountability should be voluntary, gracious, respectful, and never used to shame or
            control someone.
          </p>
        </Prose>
      </div>
      <div className="mx-auto max-w-6xl space-y-6 px-5 py-14 sm:px-8">
        <h2 className="font-display text-2xl leading-tight sm:text-3xl">What Resolve does</h2>
        <div className="grid gap-6 md:grid-cols-3">
          <Feature icon={<ShieldIcon width={22} height={22} />} title="Website Protection">
            <li>Blocks listed pornography and gambling websites from installation.</li>
            <li>Uses maintained Philippine and international domain lists.</li>
            <li>
              <Link href="/website-protection" className="underline underline-offset-4">
                Learn about BantayDNS protection
              </Link>
            </li>
          </Feature>
          <Feature icon={<EyeOffIcon width={22} height={22} />} title="AI Blur">
            <li>Images and supported video frames are analysed on your own device.</li>
            <li>Potentially explicit content can be blurred automatically.</li>
            <li>Your browsing media is never uploaded for analysis.</li>
          </Feature>
          <Feature icon={<TimerIcon width={22} height={22} />} title="Focus Mode">
            <li>Blocks distracting websites for 5 to 240 minutes while you study, work or read.</li>
            <li>Ends by itself; ending early takes two deliberate steps.</li>
            <li>Personal: no account needed, nothing is sent, and no one is alerted.</li>
          </Feature>
        </div>

        <section className="bg-muted/50 grid gap-6 rounded-2xl p-6 sm:p-8 md:grid-cols-[auto_1fr]">
          <div className="bg-card grid size-11 place-items-center rounded-xl">
            <LockIcon width={22} height={22} />
          </div>
          <div>
            <h2 className="text-xl font-semibold">Privacy, briefly</h2>
            <ul className="text-muted-foreground mt-4 grid gap-2.5 leading-relaxed md:grid-cols-2">
              <li>Preferences and Focus sessions are stored in your browser.</li>
              <li>Image and video analysis is designed to run on your device.</li>
              <li>All features work without an account.</li>
              <li>
                Read the{' '}
                <Link href="/privacy" className="underline underline-offset-4">
                  privacy policy
                </Link>{' '}
                for exactly what is stored.
              </li>
            </ul>
          </div>
        </section>
      </div>
      <div className="mx-auto max-w-6xl px-5 pb-20 sm:px-8">
        <Prose id="mortify" title="A tool, not the mortifier of sin">
          <p>
            Like any tool, Resolve can be bypassed. Our hearts can be quick to find excuses when we
            want to do something we know we should avoid. Resolve can help by interrupting a habit,
            making temptation harder to act on, and encouraging accountability.
          </p>
          <p className="font-medium">Resolve is not the ultimate mortifier of sin.</p>
          <p>
            No browser extension, blocked website, or timer can put sin to death on a person’s
            behalf. Mortification is the believer’s responsibility by the Spirit and through God’s
            grace <Ref>Romans 8:13</Ref>.
          </p>
          <p>
            Resolve is only a practical aid: it can help remove opportunities for temptation,
            encourage vigilance, and invite the support of fellow believers.
          </p>
          <p>
            It must never become a substitute for repentance, prayer, Scripture, personal
            responsibility, pastoral care, or dependence on Christ.
          </p>
        </Prose>
        <Prose id="builder" title="Who built Resolve">
          <p>
            I’m Jervil Angelo De Leon. I built Resolve to grow my skills as a developer and to help
            fellow believers pursue holiness and godliness in everyday life.
          </p>
          <p>
            <a
              href="https://jervilangelo.online"
              className="font-medium underline underline-offset-4"
              rel="noopener"
            >
              View my portfolio
            </a>
          </p>
        </Prose>
      </div>
    </>
  );
}
