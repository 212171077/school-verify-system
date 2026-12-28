import { test, expect, open } from '../fixtures/test';
import { captureSection } from '../fixtures/page-screenshots';

test('public menu remains sticky and footer branding is intact on both public pages', async ({ page }, info) => {
  const mobile = info.project.name === 'mobile';
  await page.setViewportSize(mobile ? { width: 412, height: 820 } : { width: 1320, height: 820 });
  const header = page.locator('app-public-header header');
  const footer = page.locator('app-public-footer footer');
  const nav = header.getByRole('navigation', { name: 'Main navigation' });
  const toggle = header.getByRole('button', { name: 'Toggle navigation' });
  async function assertSticky() {
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(100);
    await expect.poll(async () => Math.abs((await header.boundingBox())!.y)).toBeLessThanOrEqual(1);
    await expect(header).toBeInViewport();
    expect(await header.evaluate(el => el.contains(document.elementFromPoint(
      el.getBoundingClientRect().left + 5, el.getBoundingClientRect().top + 5)))).toBe(true);
  }
  async function assertUncovered(section: string) {
    const heading = page.locator('#' + section).getByRole('heading').first();
    await expect(heading).toBeInViewport();
    await expect.poll(async () => (await heading.boundingBox())!.y - (await header.boundingBox())!.height).toBeGreaterThanOrEqual(0);
  }
  async function openMenu() {
    if (mobile) {
      await toggle.click();
      await expect(toggle).toHaveAttribute('aria-expanded', 'true');
    }
    await expect(nav).toBeVisible();
  }
  for (const route of ['', 'top-achievers']) {
    await open(page, route);
    await expect(header).toBeVisible();
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    await assertSticky();
    const logo = footer.getByRole('img', { name: 'Gauteng Province Department of Education' });
    await expect(logo).toBeInViewport();
    expect(await logo.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0)).toBe(true);
    const image = (await logo.boundingBox())!;
    const badge = (await footer.locator('.footer-brand').boundingBox())!;
    expect(image.width).toBeGreaterThanOrEqual(180);
    expect(Math.abs(image.width / image.height - 596 / 179)).toBeLessThan(.05);
    expect(image.x - badge.x).toBeGreaterThan(8);
    expect(image.y - badge.y).toBeGreaterThan(6);
    await expect(footer.getByRole('navigation', { name: 'Footer navigation' })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(1);
    if (!route) {
      await test.info().attach('Sticky menu and branded footer while scrolled to bottom', {
        body: await page.screenshot({ animations: 'disabled', scale: 'css' }), contentType: 'image/png'
      });
      await captureSection(footer, 'Public footer');
    }
    await openMenu();
    if (mobile) {
      const menu = (await nav.boundingBox())!;
      expect(menu.y).toBeGreaterThanOrEqual((await header.boundingBox())!.height - 3);
      expect(menu.y + menu.height).toBeLessThanOrEqual(page.viewportSize()!.height + 1);
      await test.info().attach('Sticky mobile menu expanded while scrolled', {
        body: await page.screenshot({ animations: 'disabled', scale: 'css' }), contentType: 'image/png'
      });
    }
    await nav.getByRole('link', { name: 'Report school', exact: true }).click();
    await expect(page).toHaveURL(/#\/#reportSchool$/);
    if (mobile) await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await assertUncovered('reportSchool');
    // Repeated links and direct on-page scroll actions must also clear the header.
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    await assertSticky();
    await openMenu();
    await nav.getByRole('link', { name: 'Report school', exact: true }).click();
    await assertUncovered('reportSchool');
    await page.locator('#reportSchool').getByRole('button', { name: 'data privacy policy' }).click();
    await assertUncovered('dataPrivacy');
  }
  // A direct URL fragment should behave like a clicked link on first render.
  // Navigate to a fresh document rather than interrupting an in-flight smooth scroll.
  await page.goto('about:blank');
  await page.goto('/#/#contactUs');
  await expect(page.locator('.directory-meta')).toContainText(/Showing \d+–\d+ of [\d,]+ schools?/);
  await assertUncovered('contactUs');
});
