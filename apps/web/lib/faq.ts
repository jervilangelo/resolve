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
        a: 'Resolve is a free browser extension. AI Blur checks images and supported video frames on your device. Focus Mode blocks distracting websites for a set time. You can use both without an account.',
      },
      {
        q: 'Which browsers are supported?',
        a: 'The full extension works in Google Chrome, Microsoft Edge and Brave on a computer. Phones are unsupported.',
      },
      {
        q: 'How do I install it?',
        a: 'Download and unzip the latest release. From your browser’s extensions page, turn on Developer mode and choose Load unpacked. Open Resolve from the toolbar.',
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
