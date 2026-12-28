import { createHash } from 'node:crypto';
import { expect, type Page } from '@playwright/test';

export async function reviewSchoolVerifyBrandIcon(page: Page) {
  await page.goto('/#/');
  await expect(page).toHaveTitle('School Verify');

  // A versioned URL prevents users who previously visited the site from
  // continuing to see a cached Angular favicon after deployment.
  const link = page.locator('head link[rel="icon"]');
  await expect(link).toHaveCount(1);
  await expect(link).toHaveAttribute('href', 'favicon.ico?v=school-verify-1');
  const iconUrl = await link.evaluate(el => (el as HTMLLinkElement).href);
  expect(new URL(iconUrl).origin).toBe(new URL(page.url()).origin);

  // Confirm the actual deployed static asset, not merely the link markup.
  const response = await page.request.get(iconUrl);
  expect(response.ok()).toBe(true);
  const bytes = await response.body();
  expect(bytes.readUInt16LE(0)).toBe(0); // ICO reserved field
  expect(bytes.readUInt16LE(2)).toBe(1); // ICO image type
  const count = bytes.readUInt16LE(4);
  const sizes = Array.from({ length: count }, (_, index) => [
    bytes[6 + index * 16] || 256,
    bytes[7 + index * 16] || 256
  ]);
  expect(sizes).toEqual([[16, 16], [24, 24], [32, 32], [48, 48], [64, 64]]);
  // Guard against accidentally restoring the generic Angular/old template icon.
  expect(createHash('sha256').update(bytes).digest('hex')).toBe(
    'a4e73ecc9df37981d7106ff3f59645745a4cc494e8911220224112c00a03d79d'
  );

  const dimensions = await page.evaluate(async url => {
    const img = new Image();
    img.src = url;
    await img.decode();
    return [img.naturalWidth, img.naturalHeight];
  }, iconUrl);
  expect(dimensions[0]).toBeGreaterThanOrEqual(16);
  expect(dimensions[0]).toBe(dimensions[1]);
}
