import { test } from '../fixtures/test';
import { reviewPublicScreens, reviewPublicNavigation } from '../fixtures/public-screens';

test('public information, top achievers and exception pages render for visual review', async ({ page }) => {
  test.setTimeout(test.info().timeout + 30000);
  await reviewPublicScreens(page);
});

test('public navigation links integrate Top Achievers with the landing page', async ({ page }) => {
  test.setTimeout(test.info().timeout + 60000);
  await reviewPublicNavigation(page);
});
