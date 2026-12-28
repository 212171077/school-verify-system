import { test } from '../fixtures/test';
import { reviewPublicScreens } from '../fixtures/public-screens';

test('public information, top achievers and exception pages render for visual review', async ({ page }) => {
  test.setTimeout(test.info().timeout + 30000);
  await reviewPublicScreens(page);
});
