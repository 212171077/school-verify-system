import { expect, test, type Page } from '@playwright/test';

/** Exercise the welcome experience through visible public actions on both devices. */
export async function reviewPublicWelcome(page: Page) {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/#/');
  const heading = page.getByRole('heading', { name: 'Gauteng Department of Education' });
  const search = page.getByRole('textbox', { name: 'Search registered schools' });
  const primary = page.getByRole('button', { name: 'Find a school', exact: true });
  const secondary = page.getByRole('button', { name: 'Learn about School Verify' });
  const services = page.getByRole('region', { name: 'School Verify services' });
  await expect(heading).toBeInViewport();
  await expect(page.getByText('Welcome to School Verify', { exact: true })).toBeInViewport();
  await expect(primary).toBeInViewport();
  await expect(services).toBeVisible();
  await expect(search).toBeInViewport();
  await expect(page.locator('#searchSchool').getByText('Find registered school records by name or school phase.', { exact: true })).toBeVisible();
  await expect(page.locator('#searchSchool').getByText('Registered school records', { exact: true })).toBeVisible();
  const searchBox = await search.boundingBox();
  expect(searchBox).not.toBeNull();
  // Keep searching immediately available on phones, not hidden below a giant hero.
  expect(searchBox!.y + searchBox!.height).toBeLessThanOrEqual(page.viewportSize()!.height + 2);
  expect(await page.evaluate(() => Math.max(
    document.documentElement.scrollWidth - document.documentElement.clientWidth,
    document.body.scrollWidth - document.documentElement.clientWidth
  ))).toBeLessThanOrEqual(2);
  await expect(page.locator('.directory-meta')).toContainText(/Showing \d+–\d+ of [\d,]+ schools?/);
  await page.evaluate(async () => { await document.fonts.ready; });
  await test.info().attach('Public welcome — first screen', {
    body: await page.screenshot({ animations: 'disabled', scale: 'css' }), contentType: 'image/png'
  });

  await primary.click();
  await expect(search).toBeFocused();
  await search.fill('E2e Seed School');
  await expect(page.locator('.school-card-grid').getByText(/E2e Seed School/i).first()).toBeVisible();
  await expect(search).toBeInViewport();

  await secondary.click();
  await expect(page.locator('#aboutUs').getByRole('heading').first()).toBeInViewport();

  await services.getByRole('button', { name: /Report a school/ }).click();
  await expect(page.locator('#reportSchool').getByRole('heading').first()).toBeInViewport();
  await services.getByRole('button', { name: /Track a report/ }).click();
  await expect(page.locator('#checkStatus').getByRole('heading').first()).toBeInViewport();
  await services.getByRole('button', { name: /Top achievers/ }).click();
  await expect(page.getByRole('heading', { name: 'Gauteng Top Achievers' })).toBeInViewport();
  await expect(page).toHaveURL(/#\/$/);
  await page.locator('header').getByRole('link', { name: 'School Verify home' }).click();
  await expect(heading).toBeInViewport();
}
