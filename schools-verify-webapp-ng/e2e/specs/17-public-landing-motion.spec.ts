import { test, expect, open } from '../fixtures/test';

test('landing page motion is brief, decorative and leaves the school search usable', async ({ page }, info) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.setViewportSize(info.project.name === 'mobile' ? { width: 412, height: 820 } : { width: 1320, height: 820 });
  await open(page, '');
  const hero = page.locator('.hero');
  const heading = page.getByRole('heading', { name: 'Gauteng Department of Education' });
  const search = page.getByRole('textbox', { name: 'Search accredited schools' });
  const shortcuts = page.locator('.quick-actions');
  await expect(heading).toBeInViewport();
  await expect(hero).toHaveClass(/sv-scroll-revealed/);
  await expect(shortcuts).toHaveClass(/sv-scroll-revealed/);
  await expect(search).toBeInViewport();

  const glow = await hero.evaluate(element => {
    const style = getComputedStyle(element, '::after');
    const glow = document.getAnimations().find(a =>
      a instanceof CSSAnimation && a.animationName.includes('welcome-glow'));
    if (!glow) throw new Error('Expected the landing-page glow animation to be active');
    glow.pause();
    glow.currentTime = 0;
    const initial = Number(getComputedStyle(element, '::after').opacity);
    glow.currentTime = 2000;
    const peak = Number(getComputedStyle(element, '::after').opacity);
    glow.finish();
    return { name: style.animationName, duration: style.animationDuration, iterations: style.animationIterationCount, initial, peak };
  });
  expect(glow.name).toContain('welcome-glow');
  expect(glow.duration).toBe('4s');
  expect(glow.iterations).toBe('1');
  expect(glow.peak - glow.initial).toBeGreaterThan(.15);
  await expect(heading).toHaveCSS('animation-iteration-count', '1');
  for (const icon of await shortcuts.locator('.action-icon').all()) {
    await expect(icon).toHaveCSS('animation-iteration-count', '1');
    expect(await icon.evaluate(el => getComputedStyle(el).animationName)).toContain('shortcut-enter');
  }

  if (info.project.name === 'desktop') {
    const shield = page.locator('.hero-shield');
    const positions = await shield.evaluate(el => {
      const animation = el.getAnimations().find(a =>
        a instanceof CSSAnimation && a.animationName.includes('shield-float'));
      if (!animation) throw new Error('Expected the verification shield animation');
      animation.pause();
      animation.currentTime = 0;
      const before = el.getBoundingClientRect().y;
      animation.currentTime = 1710;
      const during = el.getBoundingClientRect().y;
      animation.finish();
      return { before, during };
    });
    expect(positions.before - positions.during).toBeGreaterThan(3);
    await expect(page.locator('.hero-checkmark')).toHaveCSS('animation-iteration-count', '1');
  }

  const timing = await page.evaluate(() => [...document.querySelectorAll('.hero *, .quick-actions *')].flatMap(element => {
    const s = getComputedStyle(element);
    if (s.animationName === 'none') return [];
    return [{ duration: Number.parseFloat(s.animationDuration), delay: Number.parseFloat(s.animationDelay), iterations: s.animationIterationCount }];
  }));
  expect(timing.length).toBeGreaterThan(2);
  for (const animation of timing) {
    expect(animation.iterations).toBe('1');
    expect(animation.duration + animation.delay).toBeLessThanOrEqual(5);
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(1);
  await test.info().attach('Landing page with motion settled', {
    body: await page.screenshot({ animations: 'disabled', scale: 'css' }), contentType: 'image/png'
  });

  await page.getByRole('button', { name: 'Find a school', exact: true }).click();
  await expect(search).toBeFocused();
  await search.fill('E2e Seed School');
  await expect(page.locator('.school-card-grid').getByText(/E2e Seed School/)).toBeVisible();
  await shortcuts.getByRole('button', { name: /Report a school/ }).click();
  await expect(page.locator('#reportSchool').getByRole('heading').first()).toBeInViewport();
});

test('reduced-motion preference disables landing animations and keeps actions visible', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await open(page, '');
  const hero = page.locator('.hero');
  await expect(page.getByRole('heading', { name: 'Gauteng Department of Education' })).toBeInViewport();
  await expect(page.getByRole('button', { name: 'Find a school', exact: true })).toBeInViewport();
  expect(await hero.evaluate(el => getComputedStyle(el, '::after').animationName)).toBe('none');
  for (const el of await page.locator('.hero-eyebrow, .hero h1, .hero-illustration, .hero-sun, .hero-shield, .hero-checkmark, .hero-sparkle, .quick-actions .action-icon').all()) {
    await expect(el).toHaveCSS('animation-name', 'none');
  }
  await expect(page.getByRole('heading', { name: 'Gauteng Department of Education' })).toHaveCSS('opacity', '1');
  await page.getByRole('button', { name: 'Find a school', exact: true }).click();
  await expect(page.getByRole('textbox', { name: 'Search accredited schools' })).toBeFocused();
});
