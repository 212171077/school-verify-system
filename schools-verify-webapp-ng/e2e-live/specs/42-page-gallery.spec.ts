import { test } from '../fixtures/test';
import { reviewPublicScreens } from '../../e2e/fixtures/public-screens';

test('public information, top achievers and exception pages render against the live stack', async ({ page }) => {
  await reviewPublicScreens(page);
});
