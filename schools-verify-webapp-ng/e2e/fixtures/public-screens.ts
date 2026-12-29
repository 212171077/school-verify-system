import { expect, type Page } from '@playwright/test';
import { capturePage, captureSection } from './page-screenshots';

export async function reviewPublicScreens(page: Page) {
  await page.goto('/#/');
  await expect(page.getByRole('heading', { name: 'Gauteng Department of Education' })).toBeVisible();
  await page.getByPlaceholder('Search by Keyword').fill('E2e Seed School');
  await expect(page.locator('.school-card-grid').getByText(/E2e Seed School/i).first()).toBeVisible();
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

/** Shared header/footer must work from both public routes, including mobile. */
export async function reviewPublicNavigation(page: Page) {
  const navigation = page.locator('app-public-header nav[aria-label="Main navigation"]');
  const toggle = page.getByRole('button', { name: 'Toggle navigation' });
  const mobile = page.viewportSize()!.width <= 1120;
  const openMenu = async () => {
    if (mobile && await toggle.getAttribute('aria-expanded') !== 'true') {
      await toggle.click();
      await expect(toggle).toHaveAttribute('aria-expanded', 'true');
    }
    await expect(navigation).toBeVisible();
  };
  const links = ['Verify school', 'Report school', 'Track report', 'Top Achievers', 'About', 'Data Privacy', 'Login'];
  async function verifyMenu() {
    await openMenu();
    await expect(navigation.getByRole('link')).toHaveText(links);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(1);
  }
  async function goToSection(name: string, id: string, footer = false) {
    if (!footer) await openMenu();
    const menu = footer ? page.getByRole('navigation', { name: 'Footer navigation' }) : navigation;
    await menu.getByRole('link', { name, exact: true }).click();
    await expect(page).toHaveURL(new RegExp('/#/#' + id + '$'));
    await expect(page.getByRole('heading', { name: 'Gauteng Department of Education' })).toBeVisible();
    await expect(page.locator('.directory-meta')).toContainText(/Showing \d+–\d+ of [\d,]+ schools?/);
    const heading = page.locator('#' + id).getByRole('heading').first();
    await expect(heading).toBeInViewport();
    await expect.poll(async () => {
      const [title, header] = await Promise.all([heading.boundingBox(), page.locator('app-public-header header').boundingBox()]);
      return title!.y - header!.y - header!.height;
    }).toBeGreaterThanOrEqual(0);
    if (!footer) {
      await expect(navigation.locator('a[href="#/#' + id + '"]')).toHaveAttribute('aria-current', 'location');
      await expect(navigation.locator('a.active')).toHaveCount(1);
    }
    if (mobile) await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  }
  async function showAchievers() {
    await openMenu();
    await navigation.getByRole('link', { name: 'Top Achievers', exact: true }).click();
    await expect(page).toHaveURL(/#\/top-achievers$/);
    await expect(page.getByRole('heading', { name: 'Gauteng Top Achievers' })).toBeVisible();
    if (mobile) await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  }

  await page.goto('/#/');
  await verifyMenu();
  await showAchievers();
  await verifyMenu();
  await expect(navigation.getByRole('link', { name: 'Top Achievers' })).toHaveAttribute('aria-current', 'page');
  if (mobile) {
    await capturePage(page, 'Top Achievers — mobile navigation');
    await toggle.click();
  }
  await capturePage(page, 'Top Achievers — integrated page');
  await expect(page.getByRole('navigation', { name: 'Footer navigation' }).getByRole('link')).toHaveText(['Verify school', 'About us', 'Contact us', 'Data privacy']);

  for (const [name, id] of [['Verify school', 'searchSchool'], ['Report school', 'reportSchool'], ['Track report', 'checkStatus'], ['About', 'aboutUs'], ['Data Privacy', 'dataPrivacy']]) {
    await goToSection(name, id);
    await showAchievers();
  }
  for (const [name, id] of [['Contact us', 'contactUs'], ['Data privacy', 'dataPrivacy']]) {
    await goToSection(name, id, true);
    await showAchievers();
  }
  // Clicking a current section again must scroll back to it after manual scrolling.
  await goToSection('Verify school', 'searchSchool');
  await page.evaluate(() => window.scrollTo(0, 0));
  await goToSection('Verify school', 'searchSchool');
  await showAchievers();
  await page.goBack();
  await expect(page).toHaveURL(/#\/#searchSchool$/);
  await page.goForward();
  await expect(page.getByRole('heading', { name: 'Gauteng Top Achievers' })).toBeVisible();
  await page.locator('header').getByRole('link', { name: 'School Verify home' }).click();
  await expect(page).toHaveURL(/#\/$/);
  await expect(page.getByRole('heading', { name: 'Gauteng Department of Education' })).toBeInViewport();
  await showAchievers();
  await openMenu();
  await navigation.getByRole('link', { name: 'Login', exact: true }).click();
  await expect(page).toHaveURL(/#\/login$/);
  await expect(page.getByRole('button', { name: 'Log In', exact: true })).toBeVisible();
}
