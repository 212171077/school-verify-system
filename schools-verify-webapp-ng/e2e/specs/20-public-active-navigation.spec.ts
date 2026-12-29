import { test, expect, open } from '../fixtures/test';
import type { Page } from '@playwright/test';

const sectionLinks = {
  searchSchool: 'Verify school',
  reportSchool: 'Report school',
  checkStatus: 'Track report',
  aboutUs: 'About',
  dataPrivacy: 'Data Privacy'
};

async function moveToSection(page: Page, id: string, offset = 16) {
  await page.locator('#' + id).evaluate((element, offset) => {
    const header = document.querySelector('app-public-header')!;
    window.scrollTo({ top: window.scrollY + element.getBoundingClientRect().top -
      header.getBoundingClientRect().height - offset, behavior: 'instant' });
  }, offset);
}

async function expectActive(page: Page, label: string | null) {
  const nav = page.locator('app-public-header nav');
  const active = nav.locator('.active');
  await expect(active).toHaveCount(label ? 1 : 0);
  if (label) {
    await expect(active).toHaveText(label);
    await expect(active).toHaveAttribute('aria-current', label === 'Top achievers' ? 'page' : 'location');
  }
  await expect(nav.locator('[aria-current]')).toHaveCount(label ? 1 : 0);
}

test('active navigation follows scroll in both directions without rewriting the URL', async ({ page }, info) => {
  const mobile = info.project.name === 'mobile';
  await page.setViewportSize(mobile ? { width: 412, height: 820 } : { width: 1320, height: 820 });
  await open(page, '');
  await expect(page.locator('.directory-meta')).toContainText(/Showing/);
  await expectActive(page, null);
  const ids = ['searchSchool', 'reportSchool', ...(mobile ? ['checkStatus'] : []), 'aboutUs', 'contactUs', 'dataPrivacy'];
  for (const id of [...ids, ...ids.slice(0, -1).reverse()]) {
    // A section should become active while its heading is still comfortably
    // below the sticky header (including after asynchronous layout changes).
    await moveToSection(page, id, 110);
    await expectActive(page, sectionLinks[id as keyof typeof sectionLinks] ?? null);
    await expect(page).toHaveURL(/#\/$/);
    if (id === 'aboutUs' || id === 'searchSchool') {
      const toggle = page.getByRole('button', { name: 'Toggle navigation' });
      if (mobile) await toggle.click();
      await test.info().attach('Scroll-selected ' + id, {
        body: await page.screenshot({ animations: 'disabled', scale: 'css' }), contentType: 'image/png'
      });
      if (mobile) await toggle.click();
    }
  }
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  await expectActive(page, null);
});

test('explicit tracking navigation, form focus, deep links and route changes coexist with scroll tracking', async ({ page }, info) => {
  const mobile = info.project.name === 'mobile';
  await page.setViewportSize(mobile ? { width: 412, height: 820 } : { width: 1320, height: 820 });
  await page.goto('/#/#checkStatus');
  await expect(page.locator('.directory-meta')).toContainText(/Showing/);
  await expectActive(page, 'Track report');
  await moveToSection(page, 'aboutUs');
  await expectActive(page, 'About');
  await expect(page).toHaveURL(/#\/#checkStatus$/);

  const nav = page.locator('app-public-header nav');
  const openMenu = async () => {
    if (mobile) await page.getByRole('button', { name: 'Toggle navigation' }).click();
  };
  await openMenu();
  await nav.getByRole('link', { name: 'Track report', exact: true }).click();
  await expectActive(page, 'Track report');
  await moveToSection(page, 'dataPrivacy');
  await expectActive(page, 'Data Privacy');
  await page.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' }));
  await expectActive(page, 'Data Privacy');
  await moveToSection(page, 'reportSchool');
  await expectActive(page, 'Report school');

  if (!mobile) {
    await page.locator('#referenceNumber').focus();
    await expectActive(page, 'Track report');
    await page.locator('#userName').focus();
    await expectActive(page, 'Report school');
  }
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  await page.getByRole('button', { name: /Track a report/ }).click();
  await expectActive(page, 'Track report');
  await openMenu();
  await nav.getByRole('link', { name: 'Top achievers', exact: true }).click();
  await expectActive(page, 'Top achievers');
  await page.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' }));
  await expectActive(page, 'Top achievers');
  await openMenu();
  await nav.getByRole('link', { name: 'About', exact: true }).click();
  await expectActive(page, 'About');
  await moveToSection(page, 'searchSchool');
  await expectActive(page, 'Verify school');
  await expect(page).toHaveURL(/#\/#aboutUs$/);
});
