import { test, expect, open } from '../fixtures/test';

const populatedStats = {
 success: true, totalSchools: 1284, totalLearners: 850240, totalEducators: 32570, totalOpenSchools: 1216,
 totalReportedIncidents: 38, totalReportedSchools: 24, totalOpenTasks: 16,
 incidentsChartData: { labels: ['Open', 'Closed'], data: [12, 26] },
 schoolsChartData: { labels: ['Open', 'Closed'], data: [6, 18] },
 tasksChartData: { labels: ['Open', 'Completed'], data: [16, 32] }
};

test('dashboard uses real counts and status breakdowns', async ({ page, signIn }) => {
 await page.route(url => url.pathname.endsWith('/get_dashboard_statistics'), route => route.fulfill({ status: 200, json: populatedStats }));
 await signIn('admin');
 await expect(page.getByRole('heading', { name: 'Dashboard', exact: true })).toBeVisible();
 const metrics = page.locator('.metric-card');
 await expect(metrics).toHaveCount(4);
 await expect(metrics.first().locator('.overview-box-value')).toHaveText('1,284');
 await expect(metrics.nth(1).locator('.overview-box-value')).toHaveText('850,240');
 await expect(metrics.locator('img')).toHaveCount(0);

 const tasks = page.getByRole('article').filter({ has: page.getByRole('heading', { name: 'Tasks', exact: true }) });
 await expect(tasks.locator('.breakdown-total')).toHaveText('16 open');
 await expect(tasks.locator('.status-list')).toContainText('Completed');
 await expect(tasks.locator('.status-list')).toContainText('32');
 const statusWidths = await tasks.locator('.status-bar span').evaluateAll(segments => segments.map(segment => parseFloat((segment as HTMLElement).style.width)));
 expect(statusWidths[0]).toBeCloseTo(100 / 3, 2);
 expect(statusWidths[1]).toBeCloseTo(200 / 3, 2);
 await expect(page.getByRole('link', { name: 'View school reports' })).toHaveAttribute('href', '#/dashboard/pages/all-reported-schools');
 await expect(page.getByRole('link', { name: 'View incidents' })).toHaveAttribute('href', '#/dashboard/pages/all-reported-incidents');
 await expect(page.getByRole('button', { name: 'View assigned tasks' })).toBeVisible();
 await page.getByRole('button', { name: 'View assigned tasks' }).click();
 await expect(page.getByRole('button', { name: 'Tasks', exact: true })).toHaveAttribute('aria-expanded', 'true');
 await expect(page.getByRole('heading', { name: 'Your tasks', exact: true })).toBeVisible();
});

test('dashboard API failure does not show fake zero counts; retry and role restrictions work', async ({ page, signIn }) => {
 let calls = 0;
 await page.route(url => url.pathname.endsWith('/get_dashboard_statistics'), route => route.fulfill({
  status: 200,
  json: ++calls === 1 ? { success: false } : { ...populatedStats, incidentsChartData: { labels: ['Open', 'Closed'], data: [0, 0] } }
 }));
 await signIn('worker');
 await expect(page.getByRole('alert')).toContainText('Dashboard unavailable');
 await expect(page.locator('.overview-box-value')).toHaveCount(0);
 await page.getByRole('button', { name: 'Try again' }).click();
 await expect(page.locator('.overview-box-value').first()).toHaveText('1,284');
 await expect(page.getByText('No records in this category.')).toBeVisible();
 await expect(page.getByRole('link', { name: 'View school reports' })).toHaveCount(0);
 await expect(page.getByRole('link', { name: 'View incidents' })).toHaveCount(0);
});

test('login password visibility is accessible and reset form clears the secret', async ({ page }) => {
 await open(page, 'login');
 const input = page.locator('#password');
 await expect(input).toHaveAttribute('type', 'password');
 await input.fill('SyntheticPassword123@');
 const show = page.getByRole('button', { name: 'Show password', exact: true });
 await show.focus();
 await show.press('Enter');
 await expect(input).toHaveAttribute('type', 'text');
 await expect(input).toHaveValue('SyntheticPassword123@');
 await page.getByRole('button', { name: 'Hide password', exact: true }).click();
 await expect(input).toHaveAttribute('type', 'password');
 await page.getByRole('button', { name: 'Forgot Password?' }).click();
 await expect(page.getByRole('heading', { name: 'Reset your password' })).toBeVisible();
 await page.getByRole('button', { name: 'Login', exact: true }).click();
 await expect(page.locator('#password')).toHaveValue('');
});
