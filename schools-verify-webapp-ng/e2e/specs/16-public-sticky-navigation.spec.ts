import { test, expect, open } from '../fixtures/test';
import { captureSection } from '../fixtures/page-screenshots';

test('public menu remains sticky and footer branding is intact on home and legacy Top achievers link', async ({ page }, info) => {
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

test('public navigation has readable icon links and fits through the responsive breakpoint', async ({ page }, info) => {
  const mobile = info.project.name === 'mobile';
  const widths = mobile ? [412, 360, 768, 1120] : [1320, 1121, 1920];
  await page.setViewportSize({ width: widths[0], height: 820 });
  await open(page, '');
  const header = page.locator('app-public-header header');
  const nav = header.getByRole('navigation', { name: 'Main navigation' });
  const toggle = header.getByRole('button', { name: 'Toggle navigation' });
  const links = ['Verify school', 'Report school', 'Track report', 'About', 'Top achievers', 'Data Privacy', 'Login'];

  for (const width of widths) {
    await page.setViewportSize({ width, height: 820 });
    await expect(header).toBeVisible();
    if (width <= 1120) {
      await expect(toggle).toBeVisible();
      await expect(nav).toBeHidden();
      await toggle.click();
    } else {
      await expect(toggle).toBeHidden();
    }
    await expect(nav.getByRole('link')).toHaveText(links);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(1);
    const boxes = await nav.getByRole('link').evaluateAll(elements => elements.map(element => {
      const box = element.getBoundingClientRect();
      const icon = element.querySelector('i');
      return {
        x: box.x, y: box.y, right: box.right, bottom: box.bottom, height: box.height,
        icon: icon && getComputedStyle(icon, '::before').content,
        decorative: icon?.getAttribute('aria-hidden')
      };
    }));
    if (width > 1120) {
      const brand = (await header.locator('.brand').boundingBox())!;
      expect(boxes[0].x - (brand.x + brand.width)).toBeGreaterThanOrEqual(15);
    }
    for (const box of boxes) {
      expect(box.x).toBeGreaterThanOrEqual(0);
      expect(box.right).toBeLessThanOrEqual(width + 1);
      expect(box.height).toBeGreaterThanOrEqual(44);
      expect(box.icon).not.toBe('none');
      expect(box.icon).not.toBeNull();
      expect(box.decorative).toBe('true');
    }
    for (let i = 1; i < boxes.length; i++) {
      if (width > 1120) {
        expect(boxes[i].x).toBeGreaterThanOrEqual(boxes[i - 1].right);
        expect(Math.abs(boxes[i].y - boxes[i - 1].y)).toBeLessThanOrEqual(1);
      } else {
        expect(boxes[i].y).toBeGreaterThanOrEqual(boxes[i - 1].bottom);
      }
    }
    if (width === widths[0]) {
      await test.info().attach('Updated public navigation', {
        body: await page.screenshot({ animations: 'disabled', scale: 'css' }), contentType: 'image/png'
      });
    }
    if (width <= 1120) await toggle.click();
  }

  await page.setViewportSize({ width: widths[0], height: 820 });
  if (mobile) await toggle.click();
  await nav.getByRole('link', { name: 'Data Privacy', exact: true }).click();
  await expect(page).toHaveURL(/#\/#dataPrivacy$/);
  const heading = page.locator('#dataPrivacy').getByRole('heading', { name: 'Data Privacy', exact: true });
  await expect(heading).toBeInViewport();
  await expect.poll(async () => (await heading.boundingBox())!.y - (await header.boundingBox())!.height).toBeGreaterThanOrEqual(0);
  if (mobile) {
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await toggle.click();
  }
  await expect(nav.getByRole('link', { name: 'Data Privacy' })).toHaveAttribute('aria-current', 'location');
  await expect(nav.locator('a.active')).toHaveCount(1);
  await test.info().attach('Data Privacy selected in public navigation', {
    body: await page.screenshot({ animations: 'disabled', scale: 'css' }), contentType: 'image/png'
  });
});
