import { test, expect, open } from '../fixtures/test';
import { captureSection } from '../fixtures/page-screenshots';

test('contact card fills desktop space with a decorative email illustration without changing mobile form', async ({ page }, info) => {
  await open(page, '');
  const card = page.locator('#contactUs .contact-card');
  const intro = card.locator('.contact-intro');
  const illustration = intro.locator('.contact-illustration');
  const form = card.locator('form');
  await expect(card.getByRole('heading', { name: 'Contact us' })).toBeVisible();
  await expect(illustration).toHaveAttribute('aria-hidden', 'true');
  const widths = info.project.name === 'mobile' ? [412, 360] : [1240, 1036, 800];
  for (const width of widths) {
    await page.setViewportSize({ width, height: 900 });
    await expect(form.getByRole('textbox')).toHaveCount(4);
    await expect(form.getByRole('button', { name: 'Send message' })).toBeVisible();
    const a = (await intro.boundingBox())!;
    const b = (await form.boundingBox())!;
    if (width > 760) {
      await expect(illustration).toBeVisible();
      const svg = (await illustration.locator('svg').boundingBox())!;
      const title = (await intro.getByRole('heading', { name: 'Contact us' }).boundingBox())!;
      const description = (await intro.locator('.contact-copy > p').first().boundingBox())!;
      const privacy = (await intro.getByRole('button', { name: 'Data privacy policy' }).boundingBox())!;
      expect(b.x).toBeGreaterThan(a.x + a.width);
      expect(Math.abs(a.y - b.y)).toBeLessThanOrEqual(1);
      expect(Math.abs(a.y + a.height - b.y - b.height)).toBeLessThanOrEqual(1);
      expect(svg.width).toBeGreaterThan(120);
      // Heading, artwork and copy share the same optical centre. The
      // group is centred vertically without changing the form's alignment.
      const mid = (box: {x:number; width:number}) => box.x + box.width / 2;
      const note = (await intro.locator('.privacy-note').boundingBox())!;
      for (const box of [title, svg, description, note]) {
        expect(Math.abs(mid(box) - mid(a))).toBeLessThanOrEqual(1);
      }
      expect(await intro.evaluate(el => getComputedStyle(el).textAlign)).toBe('center');
      const kicker = (await intro.locator('.section-kicker').boundingBox())!;
      expect(Math.abs((kicker.y - a.y) - (a.y + a.height - note.y - note.height))).toBeLessThanOrEqual(2);

      expect(svg.y).toBeGreaterThanOrEqual(title.y + title.height);
      expect(description.y).toBeGreaterThanOrEqual(svg.y + svg.height);
      expect(privacy.y).toBeGreaterThan(description.y + description.height);
      expect(svg.x).toBeGreaterThanOrEqual(a.x);
      expect(svg.x + svg.width).toBeLessThanOrEqual(a.x + a.width + 1);
      expect(svg.y + svg.height).toBeLessThanOrEqual(a.y + a.height + 1);
    } else {
      await expect(illustration).toBeHidden();
      expect(await intro.evaluate(el => getComputedStyle(el).textAlign)).not.toBe('center');
      expect(b.y).toBeGreaterThan(a.y + a.height);
      expect(Math.abs(a.width - b.width)).toBeLessThanOrEqual(1);
    }
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(1);
    if (width === 1036 || width === 412) await captureSection(card, 'Contact us with email illustration');
  }
  await intro.getByRole('button', { name: 'Data privacy policy' }).click();
  await expect(page.locator('#dataPrivacy').getByRole('heading', { name: 'Data Privacy', exact: true })).toBeInViewport();
});
