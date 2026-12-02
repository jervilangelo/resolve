# Releasing Resolve

Build the fixed-ID unpacked Chromium ZIP with `pnpm --filter @resolve/extension zip:beta`. Upload it to a GitHub Release as `resolve-<version>-chrome.zip`. Existing unpacked users can replace files in the same folder and reload the extension to retain local preferences.

For Chrome Web Store submission, build the store ZIP with `pnpm --filter @resolve/extension exec wxt zip -b chrome` after syncing brand and model assets with the build script. The store assigns the extension ID. See [store listing](release/STORE_LISTING.md) for privacy and permissions copy.

After publishing, run the Pages workflow from main with `gh workflow run pages.yml --ref main` so the static download page picks up the new asset.
