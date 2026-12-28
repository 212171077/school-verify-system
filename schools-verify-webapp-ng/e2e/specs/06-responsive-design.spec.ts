import { capturePage, captureSection } from '../fixtures/page-screenshots';
import { test, expect, open, school } from '../fixtures/test';
import { Page, TestInfo } from '@playwright/test';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';

// These screenshots are real renders of the production web build with synthetic
// API data. They are optional, local and never committed to the repository.
async function capture(page: Page, info: TestInfo, name: string) {
  await capturePage(page, name, info);
  const dir = process.env.E2E_DESIGN_SCREENSHOT_DIR;
  if (!dir) return;
  mkdirSync(dir, { recursive: true });
  await page.evaluate(async () => { await document.fonts.ready; });
  await page.screenshot({ path: join(dir, info.project.name + '-' + name + '.png'), animations: 'disabled', scale: 'css' });
}

async function noPageOverflow(page: Page) {
  await expect.poll(() => page.evaluate(() => Math.max(
    document.documentElement.scrollWidth - document.documentElement.clientWidth,
    document.body.scrollWidth - document.documentElement.clientWidth
  ))).toBeLessThanOrEqual(2);
}

async function inViewportWidth(page: Page, locator: ReturnType<Page['locator']>) {
  await expect(locator).toBeVisible();
  const box = await locator.boundingBox();
  const width = page.viewportSize()!.width;
  expect(box).not.toBeNull();
  expect(box!.x).toBeGreaterThanOrEqual(-2);
  expect(box!.x + box!.width).toBeLessThanOrEqual(width + 2);
}

const demoStats = {
  success: true, totalSchools: 1284, totalLearners: 850240, totalEducators: 32570, totalOpenSchools: 1216,
  totalReportedIncidents: 38, totalReportedSchools: 24, totalOpenTasks: 16,
  incidentsChartData: { labels: ['Open', 'Closed', 'In progress'], data: [12, 18, 8] },
  schoolsChartData: { labels: ['Open', 'Closed', 'In progress'], data: [6, 13, 5] },
  tasksChartData: { labels: ['Pending', 'Completed'], data: [16, 32] }
};
const demoSchools = [
  { ...school, name: 'E2e Seed School', province: 'Gauteng', townCity: 'Pretoria', createDate: '2026-12-01' },
  ...['Sample Primary School', 'Example Secondary School', 'Demo Combined School', 'Sample Academy'].map((name, i) => ({
    ...school, id: i + 2, uuid: 'demo-school-' + (i + 2), name, officialInstitutionName: name,
    province: 'Gauteng', townCity: ['Johannesburg', 'Pretoria', 'Ekurhuleni', 'Soweto'][i], sector: i === 3 ? 'Independent' : 'Public',
    createDate: '2026-12-0' + (i + 2), instStatus: i === 3 ? 'Closed' : 'Open', statusDescription: i === 3 ? 'Closed' : 'Open',
    address: 'Example address', phasePED: i === 1 ? 'Secondary' : 'Primary', telNum: '0110000000'
  }))
];

test('modern dashboard renders data and responsive role navigation', async ({ page, signIn }, info) => {
  await page.route(url => url.pathname.endsWith('/get_dashboard_statistics'), route => route.fulfill({ status: 200, json: demoStats }));
  await signIn('admin');
  await expect(page.getByRole('heading', { name: 'Dashboard', exact: true })).toBeVisible();
  await expect(page.locator('.overview-box-value').first()).toHaveText(/1[\s,]?284/);
  await expect(page.getByText('NUMBER OF SCHOOLS', { exact: false })).toBeVisible();
  const toggle = page.getByRole('button', { name: 'Toggle navigation' });
  const tasks = page.getByRole('button', { name: 'Tasks', exact: true });
  await inViewportWidth(page, toggle);
  await inViewportWidth(page, tasks);
  await noPageOverflow(page);
  if (info.project.name === 'mobile') {
    const t = await toggle.boundingBox(), b = await tasks.boundingBox();
    expect(Math.abs(t!.y - b!.y)).toBeLessThan(25);
    const cards = page.locator('.metrics-grid .metric-card');
    const [first, second] = await Promise.all([cards.nth(0).boundingBox(), cards.nth(1).boundingBox()]);
    expect(Math.abs(first!.y - second!.y)).toBeLessThan(10);
  }
  await capture(page, info, 'dashboard');
  if (info.project.name === 'mobile') await toggle.click();
  const nav = page.getByRole('navigation', { name: 'Main navigation' });
  await expect(nav.getByRole('link', { name: 'All Schools', exact: true })).toBeVisible();
  await capturePage(page, 'Main navigation', info);
  await nav.getByRole('link', { name: 'All Schools', exact: true }).click();
  await expect(page).toHaveURL(/pages\/all-schools/);
  await expect(page.getByRole('heading', { name: 'All Schools', exact: true })).toBeVisible();
  if (info.project.name === 'mobile') await expect(toggle).toHaveAttribute('aria-expanded', 'false');
});

test('school records remain readable and actionable at the current viewport', async ({ page, signIn }, info) => {
  await page.route(url => url.pathname.endsWith('/find_all_institutions'), route => route.fulfill({ status: 200, json: demoSchools }));
  await signIn('admin');
  await open(page, 'dashboard/pages/all-schools');
  await expect(page.getByRole('heading', { name: 'All Schools', exact: true })).toBeVisible();
  const row = page.locator('p-table tbody tr').filter({ hasText: 'E2e Seed School' });
  await expect(row).toBeVisible();
  await expect(row.getByText('Pretoria', { exact: true })).toBeVisible();
  await expect(row.getByText('Public', { exact: true })).toBeVisible();
  await noPageOverflow(page);
  if (info.project.name === 'mobile') {
    const buttons = row.getByRole('button');
    await expect(buttons.first()).toBeVisible();
    for (let i = 0; i < await buttons.count(); i++) await inViewportWidth(page, buttons.nth(i));
  }
  await capture(page, info, 'schools');
  await page.getByPlaceholder('Search Keyword').fill('Sample Academy');
  await expect(page.locator('p-table tbody tr').filter({ hasText: 'Sample Academy' })).toBeVisible();
  await expect(row).toHaveCount(0);
});

test('registration inputs align and remain usable on desktop and phones', async ({ page, signIn }, info) => {
  await signIn('admin');
  await open(page, 'dashboard/pages/add-school');
  await expect(page.getByRole('heading', { name: 'Add School', exact: true })).toBeVisible();
  const schoolName = page.locator('input[name="officialInstitutionName"]');
  const telephone = page.locator('input[name="telNum"]');
  await inViewportWidth(page, schoolName);
  await inViewportWidth(page, telephone);
  if (info.project.name === 'mobile') {
    const [a, b] = await Promise.all([schoolName.boundingBox(), telephone.boundingBox()]);
    expect(Math.abs(a!.x - b!.x)).toBeLessThan(10);
    expect(Math.abs(a!.width - b!.width)).toBeLessThan(15);
  }
  // Include the actual PrimeNG composite controls: a correctly positioned
  // text field alone would miss collapsed dropdowns/calendar triggers.
  for (const field of ['p-autoComplete[name="dataYear"]', 'p-datepicker[name="registrationDate"]']) {
    const host = page.locator(field);
    const input = host.locator('input');
    const trigger = host.locator('button').first();
    await inViewportWidth(page, host);
    const [outer, inner, button] = await Promise.all([host.boundingBox(), input.boundingBox(), trigger.boundingBox()]);
    expect(inner!.width).toBeGreaterThan(outer!.width - 80);
    expect(Math.abs(inner!.y - button!.y)).toBeLessThan(4);
    expect(Math.abs(inner!.height - button!.height)).toBeLessThan(4);
  }
  await noPageOverflow(page);
  await expect(page.getByRole('button', { name: 'Save and Continue' })).toBeDisabled();
  await capture(page, info, 'registration');
});

test('public verification is visible without excessive scrolling and login stays responsive', async ({ page }, info) => {
  await page.route(url => url.pathname.endsWith('/find_accredited_institutions'), route => route.fulfill({ status: 200, json: demoSchools.slice(0, 4) }));
  await open(page, '');
  const search = page.getByPlaceholder('Search by Keyword');
  await inViewportWidth(page, search);
  const box = await search.boundingBox();
  expect(box!.y + box!.height).toBeLessThanOrEqual(page.viewportSize()!.height + 2);
  await noPageOverflow(page);
  await capture(page, info, 'public-home');
  await search.fill('Sample Primary');
  await expect(page.locator('.school-result-card').filter({ hasText: 'Sample Primary School' })).toBeVisible();
  await open(page, 'login');
  await inViewportWidth(page, page.locator('#username'));
  await inViewportWidth(page, page.locator('#password'));
  await expect(page.getByRole('button', { name: 'Log In', exact: true })).toBeVisible();
  await noPageOverflow(page);
  await capture(page, info, 'login');
});

test('user administration and profile maintain their responsive actions', async ({ page, signIn }, info) => {
  await signIn('admin');
  await open(page, 'dashboard/pages/user-management');
  await expect(page.getByRole('heading', { name: 'Registered Users', exact: true })).toBeVisible();
  await noPageOverflow(page);
  await capture(page, info, 'users');
  await open(page, 'dashboard/pages/my-profile');
  await expect(page.getByRole('heading', { name: 'My Profile', exact: true })).toBeVisible();
  await inViewportWidth(page, page.getByRole('button', { name: 'Edit profile', exact: true }));
  await noPageOverflow(page);
  await capture(page, info, 'profile');
  await page.getByRole('button', { name: 'Edit profile', exact: true }).click();
  const dialog = page.getByRole('dialog', { name: 'Update Personal Info' });
  await expect(dialog).toBeVisible();
  await inViewportWidth(page, dialog.locator('#profile-title'));
  await inViewportWidth(page, dialog.locator('#profile-gender'));
  await capture(page, info, 'profile-edit');
});

test('public contact form validates and sends through the existing contact endpoint', async ({ page, calls }) => {
  await open(page, '');
  const submit = page.getByRole('button', { name: 'Send message', exact: true });
  await submit.click();
  await expect(page.getByText('Please enter a valid full name.', { exact: true })).toBeVisible();
  expect(calls.filter(c => c.path.endsWith('/contact_us'))).toHaveLength(0);
  await page.locator('#contactName').fill('Synthetic Reviewer');
  await page.locator('#contactEmail').fill('reviewer@example.invalid');
  await page.locator('#contactCell').fill('0710000000');
  await page.locator('#contactMessage').fill('Synthetic feedback for the new website.');
  await submit.click();
  await expect.poll(() => calls.find(c => c.path.endsWith('/contact_us'))?.data).toMatchObject({
    fullName: 'Synthetic Reviewer', email: 'reviewer@example.invalid', cellNumber: '0710000000',
    message: 'Synthetic feedback for the new website.'
  });
  await expect(page.getByText('Thank you. Your message has been submitted.', { exact: true })).toBeVisible();
  await captureSection(page.locator('#contactUs'), 'Contact form');
  await expect(page.locator('#contactMessage')).toHaveValue('');
});
