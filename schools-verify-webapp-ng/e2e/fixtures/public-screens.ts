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
  // Use both sides of the card on desktop, then stack the same policy
  // sections in reading order on narrow screens.
  const content = privacyCard.locator('.data-privacy-content');
  await expect(content.getByRole('heading', { level: 3 })).toHaveCount(5);
  const columns = content.locator('.privacy-column');
  await expect(columns).toHaveCount(2);
  const [whole, left, right] = await Promise.all([
    content.boundingBox(), columns.nth(0).boundingBox(), columns.nth(1).boundingBox()
  ]);
  expect(whole).not.toBeNull();
  expect(left).not.toBeNull();
  expect(right).not.toBeNull();
  if (page.viewportSize()!.width > 760) {
    expect(Math.abs(left!.y - right!.y)).toBeLessThanOrEqual(1);
    expect(Math.abs(left!.width - right!.width)).toBeLessThanOrEqual(1);
    expect(right!.x).toBeGreaterThan(left!.x + left!.width);
    expect(Math.abs(right!.x + right!.width - (whole!.x + whole!.width))).toBeLessThanOrEqual(1);
  } else {
    expect(Math.abs(left!.x - right!.x)).toBeLessThanOrEqual(1);
    expect(Math.abs(left!.width - right!.width)).toBeLessThanOrEqual(1);
    expect(right!.y).toBeGreaterThan(left!.y + left!.height);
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
