<div align="center">

<a href="https://getresolved.site">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/branding/logo/horizontal-dark-animated.svg">
    <img src="assets/branding/logo/horizontal-light-animated.svg" alt="Resolve" width="380">
  </picture>
</a>

<h3>A free browser extension for intentional browsing</h3>

<p><a href="https://getresolved.site">Website</a> · <a href="https://getresolved.site/downloads/">Download</a> · <a href="https://getresolved.site/tutorial/">Tutorial</a></p>

</div>

Resolve helps fellow believers exercise discipline and walk faithfully online. It is free and works without an account.

- **AI Blur** checks images and supported video frames on your device. The model ships with the extension and offers three sensitivity settings.
- **Focus Mode** blocks distracting websites during a 5–240 minute session. Choose optional services or add your own domains. The deadline and settings stay in your browser across restarts.

Account-based features and Accountability Mode were discontinued because the project could no longer fund its cloud infrastructure. See the [privacy policy](https://getresolved.site/privacy/) for how the browser extension handles data.

## Install

Download the Chromium ZIP from [GitHub Releases](https://github.com/jervilangelo/resolve/releases), unzip it into a folder you can keep, and choose **Load unpacked** in your desktop browser’s extensions page after enabling Developer mode. For an existing unpacked install, replace the files in the same folder and reload the extension. See the [tutorial](https://getresolved.site/tutorial/) for browser-specific steps.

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

Soli Deo Gloria!
