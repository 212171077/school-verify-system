import { test } from '../fixtures/test';
import { reviewPublicWelcome } from '../../e2e/fixtures/public-welcome';

test('public landing welcomes visitors with immediate school search and service shortcuts against the live stack', async ({ page }) => {
  await reviewPublicWelcome(page);
});
