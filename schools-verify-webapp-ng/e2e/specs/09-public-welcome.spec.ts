import { test } from '../fixtures/test';
import { reviewPublicWelcome } from '../fixtures/public-welcome';

test('public landing welcomes visitors with immediate school search and service shortcuts', async ({ page }) => {
  test.setTimeout(test.info().timeout + 30000);
  await reviewPublicWelcome(page);
});
