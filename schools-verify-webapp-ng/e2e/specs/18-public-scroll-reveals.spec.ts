import { test, expect, open, school } from '../fixtures/test';
import type { Locator, Page } from '@playwright/test';

const revealed = /\bsv-scroll-revealed\b/;
const sections = [
  '#searchSchool .section-heading', '#reportSchool', '#checkStatus', '.help-card',
  '#aboutUs .section-heading', '#aboutUs .about-card:nth-child(1)',
  '#aboutUs .about-card:nth-child(2)', '#aboutUs .about-card:nth-child(3)',
  '#contactUs .contact-card', '#dataPrivacy .privacy-card'
];

async function seedSchools(page: Page) {
  const records = Array.from({ length: 12 }, (_, i) => ({
    ...school, id: i + 1, uuid: 'seed-' + (i + 1), name: 'Sample School ' + (i + 1)
  }));
  await page.route(url => url.pathname.endsWith('/find_accredited_institutions'),
    route => route.fulfill({ status: 200, json: records }));
}

async function scrollTo(element: Locator) {
  await element.evaluate(el => el.scrollIntoView({ behavior: 'instant', block: 'center' }));
}

async function checkReveal(element: Locator) {
  await scrollTo(element);
  await expect(element).toHaveClass(revealed);
  const motion = await element.evaluate(el => {
    const animation = el.getAnimations().find(a =>
      a instanceof CSSAnimation && a.animationName.includes('landing-scroll-reveal'));
    if (!animation) throw new Error('Expected an active one-time scroll reveal');
    animation.pause();
    const delay = Number(animation.effect?.getTiming().delay ?? 0);
    const before = el.getBoundingClientRect();
    animation.currentTime = delay;
    const start = Number(getComputedStyle(el).opacity);
    animation.currentTime = delay + 210;
    const mid = Number(getComputedStyle(el).opacity);
    animation.finish();
    const after = el.getBoundingClientRect();
    return { start, mid, end: Number(getComputedStyle(el).opacity),
      positionDelta: Math.abs(before.y - after.y), widthDelta: Math.abs(before.width - after.width) };
  });
  expect(motion.start).toBeLessThan(.8);
  expect(motion.mid).toBeGreaterThan(motion.start);
  expect(motion.end).toBe(1);
  expect(motion.positionDelta).toBeLessThanOrEqual(1);
  expect(motion.widthDelta).toBeLessThanOrEqual(1);
}

test('scrolling reveals results and information cards once without moving or concealing controls', async ({ page }, info) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.setViewportSize(info.project.name === 'mobile' ? { width: 412, height: 820 } : { width: 1320, height: 820 });
  await seedSchools(page);
  await open(page, '');
  const cards = page.locator('.school-result-card');
  await expect(cards).toHaveCount(6);
  const last = cards.last();
  const privacy = page.locator('#dataPrivacy .privacy-card');
  await expect(last).not.toHaveClass(revealed);
  await expect(privacy).not.toHaveClass(revealed);
  // An off-screen element is never hidden while waiting for the observer.
  await expect(last).toHaveCSS('opacity', '1');
  await expect(privacy).toHaveCSS('opacity', '1');
  await checkReveal(last);
  await last.getByRole('button', { name: 'More Info' }).click();
  await expect(page.getByRole('dialog')).toContainText('Sample School 6');
  await page.getByRole('dialog').getByRole('button', { name: 'Ok', exact: true }).click();

  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  await scrollTo(last);
  await expect(last).toHaveClass(revealed);
  expect(await last.evaluate(el => el.getAnimations().some(a =>
    a instanceof CSSAnimation && a.animationName.includes('landing-scroll-reveal') && a.playState === 'running'))).toBe(false);

  // Paging creates new result cards that still reveal as they enter the viewport.
  await page.getByRole('button', { name: 'Next schools', exact: true }).click();
  await expect(cards.last()).toContainText('Sample School 12');
  await scrollTo(cards.last());
  await expect(cards.last()).toHaveClass(revealed);
  await expect(cards.last().getByRole('button', { name: 'More Info' })).toBeVisible();

  // Visit the lower sections in order. The same motion applies to every card
  // (some desktop neighbours can enter together, which is intentional).
  for (const selector of sections) {
    const card = page.locator(selector);
    await scrollTo(card);
    await expect(card).toHaveClass(revealed);
    expect(await card.evaluate(el => getComputedStyle(el).animationName)).toContain('landing-scroll-reveal');
  }
  await expect(privacy.getByRole('heading', { name: 'Data Privacy', exact: true })).toBeVisible();
  await expect(page.locator('app-public-header header')).toBeInViewport();
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(1);
});

for (const mode of ['reduced motion', 'no IntersectionObserver'] as const) {
  test('school results and all information sections remain visible with ' + mode, async ({ page }) => {
    if (mode === 'reduced motion') await page.emulateMedia({ reducedMotion: 'reduce' });
    else await page.addInitScript(() => { Object.defineProperty(window, 'IntersectionObserver', { configurable: true, value: undefined }); });
    await seedSchools(page);
    await open(page, '');
    const card = page.locator('.school-result-card').last();
    await expect(card).toBeVisible();
    for (const el of [card, ...sections.map(selector => page.locator(selector))]) {
      await scrollTo(el);
      await expect(el).toHaveCSS('opacity', '1');
      await expect(el).not.toHaveClass(revealed);
    }
    const privacyHeading = page.getByRole('heading', { name: 'Data Privacy', exact: true });
    await scrollTo(privacyHeading);
    await expect(privacyHeading).toBeInViewport();
    await card.getByRole('button', { name: 'More Info' }).click();
    await expect(page.getByRole('dialog')).toContainText('Sample School 6');
    await page.getByRole('dialog').getByRole('button', { name: 'Ok', exact: true }).click();
  });
}
