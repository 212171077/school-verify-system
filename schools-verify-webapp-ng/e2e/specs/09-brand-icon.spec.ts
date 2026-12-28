import { test } from '../fixtures/test';
import { reviewSchoolVerifyBrandIcon } from '../fixtures/brand-icon';

test('browser uses the School Verify shield favicon', async ({ page }) => {
  await reviewSchoolVerifyBrandIcon(page);
});
