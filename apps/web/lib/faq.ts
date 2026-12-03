/**
 * Resolve — Take every thought captive.
 * Copyright © Jervil Angelo De Leon. All rights reserved.
 * Proprietary source code. Unauthorized copying, modification, or distribution is prohibited.
 * See LICENSE for terms and applicable exceptions.
 */

export interface FaqItem {
  q: string;
  a: string;
}

export const FAQ: { id: string; title: string; items: FaqItem[] }[] = [
  {
    id: 'about',
    title: 'About Resolve',
    items: [
      {
        q: 'What does Resolve do?',
        a: 'Resolve is a free Christian browser extension. BantayDNS blocks listed pornography and gambling websites, AI Blur checks supported media locally, and Focus Mode blocks distractions on a timer. No account is required.',
      },
      {
        q: 'Which browsers are supported?',
        a: 'The full extension works in desktop Chrome, Edge and Brave. Firefox can load a temporary build with Website Protection and Focus Mode. AI Blur requires a Chromium browser. Phones are unsupported.',
      },
      {
        q: 'How do I install it?',
        a: 'Download and unzip the latest release. From your browser’s extensions page, turn on Developer mode and choose Load unpacked. Open Resolve from the toolbar.',
      },
    ],
  },
  {
    id: 'website-protection',
    title: 'BantayDNS website protection',
    items: [
      {
        q: 'Does Resolve block online gambling and pornography websites?',
        a: 'Resolve blocks listed adult and gambling hostnames using BantayDNS, which covers Philippine and international websites. You can check the active dataset and enforced hostname count in the extension.',
      },
      {
        q: 'Does website protection work without Focus Mode?',
        a: 'Yes. Website Protection is enabled by default. Focus Mode applies separate, timed restrictions to distractions and your custom Focus list.',
      },
      {
        q: 'Why can I still open a website?',
        a: 'The hostname may be absent from the active list, or the entry may cover a different hostname. Check the dataset version in the popup. Resolve verifies public BantayDNS updates before applying them.',
      },
    ],
  },
  {
    id: 'focus',
    title: 'Focus Mode',
    items: [
      {
        q: 'What does Focus Mode block?',
        a: 'It blocks common distractions like Facebook, Instagram, X, TikTok and Reddit. You can add optional services and your own domains in the extension settings between sessions.',
      },
      {
        q: 'Does the timer survive a browser restart?',
        a: 'Yes. The deadline and block list stay in your browser. When you reopen it, Resolve restores a running session or clears its rules if the deadline passed.',
      },
    ],
  },
  {
    id: 'privacy',
    title: 'AI Blur and privacy',
    items: [
      {
        q: 'Are my images uploaded to be checked?',
        a: 'Resolve never uploads browsing media for analysis. The model is packaged in the extension and runs on your device. If page pixels cannot be read directly, the extension may request the same image from the site that hosts it.',
      },
      {
        q: 'Does AI Blur catch every image?',
        a: 'The model can miss content or blur safe images. You can change its sensitivity and decide how to treat media it cannot check.',
      },
    ],
  },
];
