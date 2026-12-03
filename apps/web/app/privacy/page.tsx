/**
 * Resolve — Take every thought captive.
 * Copyright © Jervil Angelo De Leon. All rights reserved.
 * Proprietary source code. Unauthorized copying, modification, or distribution is prohibited.
 * See LICENSE for terms and applicable exceptions.
 */

import { Contact, ProsePage, Section } from '@/components/prose-page';
import { pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata({
  path: '/privacy',
  title: 'Privacy policy',
  description:
    'How Resolve applies BantayDNS rules, processes images on your device, and stores Focus settings in your browser.',
});

export default function PrivacyPage() {
  return (
    <ProsePage title="Privacy policy" updated="3 December 2026">
      <Section title="Local settings and Focus sessions">
        <p>
          Resolve works without an account. The extension saves your preferences, Focus block list
          and session deadline in your browser’s local extension storage. It uses those settings to
          block websites on this device. Resolve does not sync these settings or send browsing
          history or timer activity to a server.
        </p>
      </Section>
      <Section title="BantayDNS website protection">
        <p>
          Resolve applies bundled and downloaded BantayDNS rules in your browser. It checks GitHub
          Releases for public dataset updates and saves the active version locally. Requests for
          those files do not include the sites you visit, your browsing history, or your Focus
          settings. GitHub receives the normal network information needed to serve the downloads.
        </p>
      </Section>
      <Section title="AI Blur">
        <p>
          The model ships with the extension. It checks images and supported video frames on your
          device. Resolve does not upload media for analysis. If the browser cannot read an image’s
          pixels in the page, the extension may request the image from its original host without
          credentials or a referrer. The host can see that request.
        </p>
        <p>
          Resolve 0.6.2 requests access to all sites at installation so AI Blur can work by default
          and website restrictions can show Resolve’s block pages. Earlier versions ask for site
          access when you enable these features. You can manage site access in the browser’s
          extension settings.
        </p>
      </Section>
      <Section title="The website and downloads">
        <p>
          The website is static and does not include Resolve analytics. GitHub hosts the site and
          release downloads and handles normal web requests under its own privacy policy. External
          links, including support and donation links, lead to services with their own policies.
        </p>
      </Section>
      <Section title="Data from older versions">
        <p>
          Resolve has discontinued authentication and Accountability Mode. The former production
          services that held accounts, group memberships, alert settings, and avatars were deleted
          on 2 December 2026. Resolve did not create a user-data export during shutdown. Copies of
          emails already delivered may still be in the recipients’ mailboxes.
        </p>
        <p>
          Updating to Resolve 0.6.1 clears the extension’s old account and group settings when it
          starts. Your local AI Blur and Focus settings are kept when you update the same
          installation.
        </p>
      </Section>
      <Section title="Contact">
        <p>
          For privacy questions or data requests, email <Contact />. Please avoid sending browsing
          history or sensitive screenshots.
        </p>
      </Section>
    </ProsePage>
  );
}
