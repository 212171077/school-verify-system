import { expect, type Page } from '@playwright/test';
import { capturePage, captureSection } from './page-screenshots';

export async function reviewPublicScreens(page: Page) {
  await page.goto('/#/');
  await expect(page.getByRole('heading', { name: 'Gauteng Department of Education' })).toBeVisible();
  await page.getByPlaceholder('Search by Keyword').fill('E2e Seed School');
  await expect(page.locator('p-table tbody').getByText(/E2e Seed School/i).first()).toBeVisible();
  // The privacy card must share the same left and right edges as the
  // search and contact cards, regardless of the current viewport.
  const privacyCard = page.locator('#dataPrivacy .privacy-card');
  await expect(privacyCard).toBeVisible();
  for (const selector of ['#searchSchool .search-panel', '#contactUs .contact-card']) {
    const otherCard = page.locator(selector);
    await expect(otherCard).toBeVisible();
    const [privacy, other] = await Promise.all([privacyCard.boundingBox(), otherCard.boundingBox()]);
    expect(privacy).not.toBeNull();
    expect(other).not.toBeNull();
    expect(Math.abs(privacy!.x - other!.x)).toBeLessThanOrEqual(1);
    expect(Math.abs(privacy!.width - other!.width)).toBeLessThanOrEqual(1);
  }
  await capturePage(page, 'Public homepage');
  for (const [selector, heading] of [['#aboutUs', 'About Us'], ['#contactUs', 'Contact us'], ['#dataPrivacy', 'Data Privacy']]) {
    const section = page.locator(selector);
    await expect(section.getByRole('heading', { name: heading, exact: true })).toBeVisible();
    await captureSection(section, heading);
  }
  for (const [route, heading] of [
    ['top-achievers', 'Gauteng Top Achievers'], ['error', 'Something went wrong'],
    ['access', 'Access Denied'], ['notfound', 'Page Not Found']
  ]) {
    await page.goto('/#/' + route);
    await expect(page.getByRole('heading', { name: heading, exact: true })).toBeVisible();
    await capturePage(page, heading);
  }
}
