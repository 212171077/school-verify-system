import { test } from '../fixtures/test';
import { reviewSchoolVerifyBrandIcon } from '../../e2e/fixtures/brand-icon';

test('browser uses the School Verify shield favicon from the live stack', async ({ page }) => {
  await reviewSchoolVerifyBrandIcon(page);
});
