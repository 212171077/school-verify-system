import { test, expect, open } from '../fixtures/test';
import type { Locator, Page } from '@playwright/test';

const revealClass = /\bsv-scroll-revealed\b/;
async function gotoSection(page: Page, id: string) {
  await page.locator('#' + id).evaluate(el => window.scrollTo({
    top: el.getBoundingClientRect().top + window.scrollY - 85, behavior: 'instant'
  }));
}
async function reset(page: Page, visible: Locator) {
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  await expect(visible).toHaveCount(0);
}

test('About Us, contact form, top achievers and privacy reveal separate content groups in reading order', async ({ page }, info) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.setViewportSize(info.project.name === 'mobile' ? { width: 412, height: 820 } : { width: 1320, height: 1050 });
  await open(page, '');
  const groups = [
    { id:'aboutUs', selector:'.about-card', gap:155 },
    { id:'contactUs', selector:'.contact-intro, .contact-fields > .form-group, .contact-fields > .form-actions', gap:90 },
    { id:'topAchievers', selector:'.achievers-header, .section-head, .ranking-card, .award-card, .noted-achiever-card, .info-card', gap:140 },
    { id:'dataPrivacy', selector:'.privacy-card .section-heading, .privacy-policy-section', gap:115 }
  ];
  for (const group of groups) {
    const items = page.locator('#' + group.id).locator(group.selector);
    const visible = items.and(page.locator('.sv-scroll-revealed'));
    await reset(page, visible);
    await gotoSection(page, group.id);
    await expect.poll(() => visible.count()).toBeGreaterThanOrEqual(2);
    const result = await visible.evaluateAll(elements => {
      const animations = elements.map(el => {
        const a = el.getAnimations().find(a => a instanceof CSSAnimation && /(?:detail|achiever)-scroll-reveal/.test(a.animationName));
        if (!a) throw new Error('Expected a separate information-content animation');
        a.pause();
        return a;
      });
      const delays = animations.map(a => Number(a.effect?.getTiming().delay));
      const before = elements.map(el => el.getBoundingClientRect().top);
      const atStart = animations.map((a,i) => {
        a.currentTime = Number(a.effect?.getTiming().delay);
        return Number(getComputedStyle(elements[i]).opacity);
      });
      const midway = animations.map((a,i) => {
        a.currentTime = Number(a.effect?.getTiming().delay) + Number(a.effect?.getTiming().duration) / 2;
        return Number(getComputedStyle(elements[i]).opacity);
      });
      animations.forEach(a => a.finish());
      return { delays, atStart, midway, final: elements.map(el => Number(getComputedStyle(el).opacity)),
        moved: elements.map((el,i)=>Math.abs(el.getBoundingClientRect().top-before[i])) };
    });
    expect(result.delays).toEqual(result.delays.map((_, i) => Math.min(i, 5) * group.gap));
    for(let i=0;i<result.delays.length;i++) {
      expect(result.atStart[i]).toBeLessThan(.25);
      expect(result.midway[i]).toBeGreaterThan(result.atStart[i]);
      expect(result.final[i]).toBe(1);
      expect(result.moved[i]).toBeLessThanOrEqual(1);
    }
    if(group.id==='topAchievers') {
      const last=page.locator('#topAchievers .info-card').last();
      await last.evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));
      await expect(last).toHaveClass(revealClass);
      await reset(page, visible);
      await gotoSection(page,'topAchievers');
      await expect(page.locator('#topAchievers .achievers-header')).toHaveClass(revealClass);
      await expect(page.locator('#topAchievers .achievers-header')).toHaveCSS('animation-name', /achiever-scroll-reveal/);
    }
    if(group.id==='dataPrivacy') {
      // Below-the-fold policy paragraphs get their own reveal when reached.
      const last=page.locator('#dataPrivacy .privacy-policy-section').last();
      await last.evaluate(el=>el.scrollIntoView({block:'center', behavior:'instant'}));
      await expect(last).toHaveClass(revealClass);
    }
    await test.info().attach(group.id+' — animated content settled', {
      body: await page.screenshot({animations:'disabled',scale:'css'}),contentType:'image/png'
    });
  }
});

test('contact field focus completes the animation without replaying on blur or losing input', async ({ page }) => {
  await open(page, '');
  await gotoSection(page, 'contactUs');
  const input = page.getByLabel('Full name', {exact:true});
  const contact = page.locator('#contactUs');
  const revealed = contact.locator('.sv-scroll-revealed');
  await expect.poll(() => revealed.count()).toBeGreaterThan(1);
  await input.focus();
  await input.fill('Example Parent');
  await expect(input).toBeFocused();
  await expect(input).toHaveValue('Example Parent');
  for(const el of await revealed.all()) {
    await expect(el).toHaveClass(/sv-scroll-completed/);
    await expect(el).toHaveCSS('opacity','1');
    await expect(el).toHaveCSS('animation-name','none');
  }
  await input.blur();
  for(const el of await revealed.all()) {
    await expect(el).toHaveCSS('animation-name','none');
  }
  await reset(page,revealed);
  await gotoSection(page,'contactUs');
  await expect(input).toHaveValue('Example Parent');
  await expect.poll(()=>revealed.count()).toBeGreaterThan(1);
  await expect(revealed.first()).not.toHaveClass(/sv-scroll-completed/);
  expect(await revealed.first().evaluate(el=>getComputedStyle(el).animationName)).toContain('detail-scroll-reveal');
});
