import { test, expect, open, school } from '../fixtures/test';
import type { Locator, Page } from '@playwright/test';

const revealed = /\bsv-scroll-revealed\b/;
const sections = [
  '#searchSchool .section-heading', '#reportSchool', '#checkStatus', '.help-card',
  '#aboutUs .section-heading', '#aboutUs .about-card:nth-child(1)',
  '#aboutUs .about-card:nth-child(2)', '#aboutUs .about-card:nth-child(3)',
  '#contactUs .contact-intro',
  '#contactUs .contact-fields .form-group:nth-child(1)', '#contactUs .contact-fields .form-group:nth-child(2)',
  '#contactUs .contact-fields .form-group:nth-child(3)', '#contactUs .contact-fields .form-group:nth-child(4)',
  '#contactUs .form-actions', '#topAchievers .achievers-header', '#topAchievers .ranking-card:nth-child(1)', '#topAchievers .ranking-card:nth-child(2)', '#topAchievers .ranking-card:nth-child(3)', '#topAchievers .award-card:nth-child(1)', '#topAchievers .noted-achiever-card:nth-child(1)', '#topAchievers .info-card:nth-child(2)', '#dataPrivacy .section-heading',
  '#dataPrivacy .privacy-column:nth-child(1) .privacy-policy-section:nth-child(1)',
  '#dataPrivacy .privacy-column:nth-child(1) .privacy-policy-section:nth-child(2)',
  '#dataPrivacy .privacy-column:nth-child(2) .privacy-policy-section:nth-child(1)',
  '#dataPrivacy .privacy-column:nth-child(2) .privacy-policy-section:nth-child(2)',
  '#dataPrivacy .privacy-column:nth-child(2) .privacy-policy-section:nth-child(3)'
];

async function seedSchools(page: Page, gate?: Promise<void>) {
  const records = Array.from({ length: 12 }, (_, i) => ({
    ...school, id: i + 1, uuid: 'seed-' + (i + 1), name: 'Sample School ' + (i + 1)
  }));
  await page.route(url => url.pathname.endsWith('/find_accredited_institutions'),
    async route => { await gate; return route.fulfill({ status: 200, json: records }); });
}

async function scrollTo(element: Locator) {
  await element.evaluate(el => el.scrollIntoView({ behavior: 'instant', block: 'center' }));
}

async function checkReveal(element: Locator) {
  await scrollTo(element);
  await expect(element).toHaveClass(revealed);
  const motion = await element.evaluate(el => {
    const animation = el.getAnimations().find(a =>
      a instanceof CSSAnimation && /(?:landing|school|detail|achiever)-scroll-reveal/.test(a.animationName));
    if (!animation) throw new Error('Expected an active scroll reveal');
    animation.pause();
    const delay = Number(animation.effect?.getTiming().delay ?? 0);
    const before = el.getBoundingClientRect();
    animation.currentTime = delay;
    const start = Number(getComputedStyle(el).opacity);
    animation.currentTime = delay + Number(animation.effect?.getTiming().duration) / 2;
    const mid = Number(getComputedStyle(el).opacity);
    animation.finish();
    const after = el.getBoundingClientRect();
    return { start, mid, end: Number(getComputedStyle(el).opacity),
      positionDelta: Math.abs(before.y - after.y), widthDelta: Math.abs(before.width - after.width) };
  });
  expect(motion.start).toBeLessThan(.4);
  expect(motion.mid).toBeGreaterThan(motion.start);
  expect(motion.end).toBe(1);
  expect(motion.positionDelta).toBeLessThanOrEqual(1);
  expect(motion.widthDelta).toBeLessThanOrEqual(1);
}

test('scrolling replays results and information cards without shifting their layout', async ({ page }, info) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.setViewportSize(info.project.name === 'mobile' ? { width: 412, height: 820 } : { width: 1320, height: 820 });
  await seedSchools(page);
  await open(page, '');
  const cards = page.locator('.school-result-card');
  await expect(cards).toHaveCount(6);
  const last = cards.last();
  const privacy = page.locator('#dataPrivacy .privacy-policy-section').last();
  await expect(last).not.toHaveClass(revealed);
  await expect(privacy).not.toHaveClass(revealed);
  // An off-screen element is never hidden while waiting for the observer.
  await expect(last).toHaveCSS('opacity', '1');
  await expect(privacy).toHaveCSS('opacity', '1');
  await checkReveal(last);
  // Exit in both directions, then re-enter. An actual new animation must run.
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  await expect(last).not.toHaveClass(revealed);
  await checkReveal(last);
  await scrollTo(privacy);
  await expect(last).not.toHaveClass(revealed);
  await checkReveal(last);
  await last.getByRole('button', { name: 'More Info' }).click();
  await expect(page.getByRole('dialog')).toContainText('Sample School 6');
  await page.getByRole('dialog').getByRole('button', { name: 'Ok', exact: true }).click();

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
    expect(await card.evaluate(el => getComputedStyle(el).animationName)).toMatch(/(?:landing|detail|achiever)-scroll-reveal/);
  }
  await expect(page.getByRole('heading', { name: 'Data Privacy', exact: true })).toBeVisible();
  const about = page.locator('#aboutUs .about-card').first();
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  await expect(about).not.toHaveClass(revealed);
  const hero = page.locator('.hero');
  await expect(hero).toHaveClass(revealed);
  await checkReveal(about);
  await expect(hero).not.toHaveClass(revealed);
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  await expect(hero).toHaveClass(revealed);
  expect(await hero.evaluate(el => el.getAnimations({ subtree: true }).some(a =>
    a instanceof CSSAnimation && a.animationName.includes('welcome-glow')))).toBe(true);
  await expect(page.locator('app-public-header header')).toBeInViewport();
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(1);
});

test('newly loaded visible schools appear one at a time in reading order', async ({ page }, info) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.setViewportSize(info.project.name === 'mobile' ? { width: 412, height: 820 } : { width: 1320, height: 1000 });
  let release!: () => void;
  const gate = new Promise<void>(resolve => { release = resolve; });
  await seedSchools(page, gate);
  await open(page, '');
  const search = page.locator('#searchSchool');
  await expect(search).toBeVisible();
  await search.evaluate(el => window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 85, behavior: 'instant' }));
  release();
  const cards = page.locator('.school-result-card');
  await expect(cards).toHaveCount(6);
  const entering = page.locator('.school-result-card.sv-scroll-revealed');
  await expect.poll(() => entering.count()).toBeGreaterThanOrEqual(2);

  const frames = await entering.evaluateAll(elements => {
    const animations = elements.map(element => {
      const animation = element.getAnimations().find(a =>
        a instanceof CSSAnimation && a.animationName.includes('school-scroll-reveal'));
      if (!animation) throw new Error('School reveal animation is missing');
      animation.pause();
      return animation;
    });
    const delays = animations.map(a => Number(a.effect?.getTiming().delay));
    const opacities = (time: number) => animations.map((animation, index) => {
      animation.currentTime = time;
      return Number(getComputedStyle(elements[index]).opacity);
    });
    const first = opacities(110);
    const second = opacities(330);
    animations.forEach(a => a.finish());
    return { delays, first, second };
  });
  expect(frames.delays).toEqual(frames.delays.map((_, index) => index * 220));
  expect(frames.first[0]).toBeGreaterThan(0);
  expect(frames.first[0]).toBeLessThan(1);
  expect(frames.first.slice(1)).toEqual(frames.first.slice(1).map(() => 0));
  expect(frames.second[0]).toBe(1);
  expect(frames.second[1]).toBeGreaterThan(0);
  expect(frames.second[1]).toBeLessThan(1);
  expect(frames.second.slice(2)).toEqual(frames.second.slice(2).map(() => 0));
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
