/**
 * Resolve — Take every thought captive.
 * Copyright © Jervil Angelo De Leon. All rights reserved.
 * Proprietary source code. Unauthorized copying, modification, or distribution is prohibited.
 * See LICENSE for terms and applicable exceptions.
 */

import type { Metadata } from 'next';
import Link from 'next/link';
import { Contact, ProsePage, Section } from '@/components/prose-page';
import { pageMetadata } from '@/lib/seo';

export const metadata: Metadata = pageMetadata({
  path: '/terms',
  title: 'Terms of use',
  description: 'The terms for using Resolve, the free browser extension and website.',
});

export default function TermsPage() {
  return (
    <ProsePage
      title="Terms of use"
      updated="2 December 2026"
      intro={
        <p>
          These terms apply to the Resolve website and browser extension. By using them you agree to
          these terms and to the <Link href="/privacy">privacy policy</Link>.
        </p>
      }
    >
      <Section title="A supporting tool">
        <p>
          Resolve is offered to help people who choose to pursue faithfulness online. It is a
          supporting tool, never a replacement for the local church, and it can be bypassed: the
          extension can be turned off or removed, other browsers and devices are not covered, and
          the media filter makes mistakes in both directions. Features may change over time.
        </p>
      </Section>

      <Section title="No warranty">
        <p>
          Resolve is provided as is, without guarantees that it will always be available, block
          everything you intend. To the extent the law allows, the operator is not liable for
          indirect or consequential losses from using it.
        </p>
      </Section>

      <Section title="Changes and contact">
        <p>
          We may update these terms; the date above shows the latest version. Questions: <Contact />
          .
        </p>
      </Section>
    </ProsePage>
  );
}
