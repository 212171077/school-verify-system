import { test, expect, open } from '../fixtures/test';
import { captureSection } from '../fixtures/page-screenshots';

test('public report and tracking have separate rows at every screen size', async ({ page }, info) => {
  await open(page, '');
  const report = page.locator('#reportSchool');
  const status = page.locator('#checkStatus');
  const help = page.locator('.help-card');
  await expect(report.getByRole('heading', { name: 'Personal details' })).toBeVisible();
  const widths = info.project.name === 'mobile' ? [412, 360] : [1440, 1148, 900, 761];
  for (const width of widths) {
    await page.setViewportSize({ width, height: 900 });
    const [a, b, c] = await Promise.all([report.boundingBox(), status.boundingBox(), help.boundingBox()]);
    expect(a && b && c).toBeTruthy();
    expect(Math.abs(a!.x - b!.x)).toBeLessThanOrEqual(1);
    expect(b!.y).toBeGreaterThan(a!.y + a!.height);
    const search = (await page.locator('#searchSchool').boundingBox())!;
    expect(Math.abs(a!.width - search.width)).toBeLessThanOrEqual(1);
    if (width > 760) {
      expect(Math.abs(b!.y - c!.y)).toBeLessThanOrEqual(1);
      expect(Math.abs(b!.height - c!.height)).toBeLessThanOrEqual(1);
      expect(c!.x).toBeGreaterThan(b!.x + b!.width);
      expect(Math.abs(c!.x + c!.width - a!.x - a!.width)).toBeLessThanOrEqual(1);
    } else {
      expect(Math.abs(a!.width - b!.width)).toBeLessThanOrEqual(1);
      expect(Math.abs(b!.x - c!.x)).toBeLessThanOrEqual(1);
      expect(c!.y).toBeGreaterThan(b!.y + b!.height);
      expect(Math.abs(b!.width - c!.width)).toBeLessThanOrEqual(1);
    }
    for (const card of [status, help]) {
      const icon = (await card.locator('.service-card-heading .action-icon').boundingBox())!;
      const title = (await card.getByRole('heading').boundingBox())!;
      expect(title.x).toBeGreaterThanOrEqual(icon.x + icon.width);
      expect(title.y).toBeLessThan(icon.y + icon.height);
      expect(title.y + title.height).toBeGreaterThan(icon.y);
      const button = card.getByRole('button');
      await expect(button).toBeVisible();
      const box = (await button.boundingBox())!;
      expect(box.height).toBeGreaterThanOrEqual(43);
      expect(box.x + box.width).toBeLessThanOrEqual(width);
    }
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(1);
    if (width === 1148 || width === 412) await captureSection(page.locator('.service-grid'), 'Separate report and tracking rows');
  }
  await help.getByRole('button', { name: 'Contact us' }).click();
  await expect(page.locator('#contactUs').getByRole('heading', { name: 'Contact us' })).toBeInViewport();
});
