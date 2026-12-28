import { test } from '../fixtures/test';
import { reviewPublicScreens, reviewPublicNavigation } from '../../e2e/fixtures/public-screens';

test('public information, top achievers and exception pages render against the live stack', async ({ page }) => {
  await reviewPublicScreens(page);
});

test('public navigation links integrate Top Achievers with the landing page', async ({ page }) => {
  test.setTimeout(test.info().timeout + 60000);
  await reviewPublicNavigation(page);
});
