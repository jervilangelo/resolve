<div align="center">

<a href="https://getresolved.site">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/branding/logo/horizontal-dark-animated.svg">
    <img src="assets/branding/logo/horizontal-light-animated.svg" alt="Resolve" width="380">
  </picture>
</a>

<h1>Resolve</h1>
<p>A free Christian browser extension for intentional browsing and digital discipline.</p>

<p><a href="https://getresolved.site">Website</a> · <a href="https://getresolved.site/downloads/">Download</a> · <a href="https://getresolved.site/tutorial/">Tutorial</a></p>
<a href="https://github.com/jervilangelo/resolve/releases/latest"><img alt="Latest GitHub release" src="https://img.shields.io/github/v/release/jervilangelo/resolve"></a>
<a href="LICENSE"><img alt="Resolve proprietary license" src="https://img.shields.io/badge/license-proprietary-slategray"></a>

</div>

Resolve helps believers take their thoughts captive and walk in greater faithfulness to Christ, especially where online temptation can be private, persistent, and difficult to resist. The extension is free and requires no account.

God has given the local church and the fellowship of believers for encouragement and care (Hebrews 3:12–13, Galatians 6:1–2, James 5:16). We encourage believers to join and participate faithfully in a sound local church, where pastors, elders, and fellow members can know and care for them personally.

**Resolve is only a supporting tool, never a replacement for membership, discipleship, pastoral oversight, fellowship, or accountability in the local church.** Read more about [why Resolve exists](https://getresolved.site/about/#purpose).

## What it does

- **[Website Protection](https://getresolved.site/website-protection/)** blocks listed adult and online gambling hostnames by default, including Philippine and international domains. It uses the maintained [BantayDNS dataset](https://jervilangelo.github.io/bantaydns/), a separate [open-source project](https://github.com/jervilangelo/bantaydns). Resolve checks for new dataset releases daily and verifies the files before updating local rules.
- **AI Blur** checks images and supported video frames on your device and blurs potentially explicit media. The bundled model offers three sensitivity settings.
- **Focus Mode** blocks distracting websites during a 5–240 minute session. Choose optional services or add your own domains. The deadline and settings stay in your browser across restarts.

Your media stays on your device during analysis. Your preferences and Focus sessions stay in your browser, and the public blocklist update requests do not include your browsing history. See the [privacy policy](https://getresolved.site/privacy/).

<p><img src="apps/web/public/tutorial/protection-popup.png" width="320" alt="Resolve Chromium popup showing the installed BantayDNS snapshot, Focus Mode and AI Blur"></p>

## Install

- **Chrome, Edge, and Brave on desktop:** Download the Chromium ZIP from [GitHub Releases](https://github.com/jervilangelo/resolve/releases/latest). Extract it into a permanent folder, open the browser’s extensions page, enable Developer mode, and choose **Load unpacked**. For an update, replace the files in the existing folder and reload Resolve.
- **Firefox on desktop:** Use the temporary add-on build for Website Protection and Focus Mode. It is removed when Firefox restarts. AI Blur is available on Chromium browsers.

See the [installation tutorial](https://getresolved.site/tutorial/) or [downloads page](https://getresolved.site/downloads/) for browser-specific steps.

## Development

Use the Node version in `.nvmrc` and the pnpm version in `package.json`.

```sh
pnpm install --frozen-lockfile
pnpm dev:web
pnpm dev:extension
pnpm build
pnpm e2e
```

The website exports to `apps/web/out` and deploys to GitHub Pages from `main`. Build the unpacked release ZIP with `pnpm --filter @resolve/extension zip:beta`. Its fixed public key preserves the extension ID for updates. The store build uses a store-assigned ID.

Resolve is built by [Jervil Angelo De Leon](https://jervilangelo.online). The source code is proprietary under the [Resolve license](LICENSE).

Soli Deo Gloria!
