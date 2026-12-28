import { expect, type Page } from '@playwright/test';

/** Feedback is replaced, not stacked, whenever a new action completes. */
export async function expectLatestToast(page: Page, detail: string | RegExp) {
  const messages = page.locator('.p-toast-message:visible');
  await expect(messages.filter({ hasText: detail }).first()).toBeVisible();
  // Check before an older toast could simply expire on its own (3s).
  await expect(messages).toHaveCount(1, { timeout: 750 });
  await expect(messages.first()).toContainText(detail);
}
