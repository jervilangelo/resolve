/**
 * Resolve — Take every thought captive.
 * Copyright © Jervil Angelo De Leon. All rights reserved.
 * Proprietary source code. Unauthorized copying, modification, or distribution is prohibited.
 * See LICENSE for terms and applicable exceptions.
 */

import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '../fixtures/extension';

test('popup offers Focus Mode and AI Blur immediately', async ({ page, extensionId }) => {
  await page.goto(`chrome-extension://${extensionId}/popup.html`);
  await expect(page.getByRole('img', { name: 'Resolve' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Focus Mode' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'AI Blur' })).toBeVisible();
  const protection = page.getByRole('region', { name: 'Website Protection' });
  await expect(protection.getByText('Protected', { exact: true })).toHaveCount(2);
  await expect(protection.getByText(/^dataset-\d{4}\.\d{2}\.\d{2}\.\d+$/)).toBeVisible();
});

test('options page offers custom Focus websites', async ({ page, extensionId }) => {
  await page.goto(`chrome-extension://${extensionId}/options.html`);
  await expect(page.getByRole('heading', { name: 'Settings', level: 1 })).toBeVisible();
  await expect(page.getByRole('textbox', { name: 'Custom websites' })).toBeVisible();
});

for (const pageName of ['popup', 'options']) {
  test(`${pageName} page has no accessibility violations (WCAG 2.1 A/AA)`, async ({
    page,
    extensionId,
  }) => {
    await page.goto(`chrome-extension://${extensionId}/${pageName}.html`);
    await page.getByRole('heading', { name: 'Focus Mode' }).waitFor();
    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
      .analyze();
    expect(results.violations.map((v) => `${v.id}: ${v.help}`)).toEqual([]);
  });
}
