import { test, type Page, type Locator, type TestInfo } from '@playwright/test';

/** Call only after asserting that the intended screen/state has rendered. */
export async function capturePage(page: Page, name: string, info: TestInfo = test.info()) {
  const modal = await page.locator('[role="dialog"]:visible, [role="alertdialog"]:visible').count() > 0;
  const image = await page.screenshot({
    fullPage: !modal, animations: 'disabled', scale: 'css', timeout: 10000,
    // Also mask the login field if its password visibility toggle is active.
    mask: [page.locator('input[type="password"], input[autocomplete="current-password"], input[autocomplete="new-password"], #password, #confirmPassword')],
  });
  await info.attach(name, { body: image, contentType: 'image/png' });
}

/** Public landing-page sections can be taller than a phone viewport. */
export async function captureSection(section: Locator, name: string, info: TestInfo = test.info()) {
  await info.attach(name, {
    body: await section.screenshot({ animations: 'disabled', scale: 'css', timeout: 10000 }),
    contentType: 'image/png',
  });
}
