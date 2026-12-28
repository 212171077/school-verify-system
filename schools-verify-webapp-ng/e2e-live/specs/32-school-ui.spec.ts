import { capturePage } from '../../e2e/fixtures/page-screenshots';
import { Page, APIRequestContext, Locator } from '@playwright/test';
import { test, expect, open, confirm, db, sql, loginApi, getApi, mailCount } from '../fixtures/test';

async function fillFields(page: Page, fields: Record<string, string>) {
  for (const [name, value] of Object.entries(fields)) {
    await page.locator('input[name="' + name + '"], textarea[name="' + name + '"]').fill(value);
  }
}

async function chooseFields(page: Page, fields: Record<string, string>) {
  for (const [name, value] of Object.entries(fields)) {
    await page.locator('p-autoComplete[name="' + name + '"] input').fill(value);
    await page.getByRole('option', { name: value, exact: true }).click();
  }
}

async function registerSchoolInBrowser(page: Page, name: string, natEmis: string) {
  await open(page, 'dashboard/pages/add-school');
  const next = page.getByRole('button', { name: 'Save and Continue' });
  await expect(next).toBeDisabled();
  // Trying to bypass the wizard by clicking a later step must not change the step.
  await expect(page.locator('.step').filter({ hasText: 'Administrative Info' })).toHaveClass(/disabled/);
  await expect(page.locator('input[name="officialInstitutionName"]')).toBeVisible();

  await fillFields(page, { officialInstitutionName: name, natEmis, telNum: '0110000000' });
  await chooseFields(page, {
    dataYear: String(new Date().getFullYear()), instStatus: 'Open', sector: 'Test Sector',
    typeDoE: 'Test TypeDoE', phasePED: 'Test PhasePED', specialisation: 'Test Specialisation',
  });
  await page.locator('p-datepicker[name="registrationDate"] button').click();
  await page.locator('.p-datepicker:visible .p-datepicker-today span[data-date]').click();
  await expect(next).toBeEnabled();
  await capturePage(page, 'School registration — basic details');
  await next.click();

  await expect(next).toBeDisabled();
  await fillFields(page, { paypointNo: '1', componentNo: '1', examNo: '1' });
  await chooseFields(page, {
    ownerLand: 'Test OwnerLand', ownerBuilding: 'Test OwnerBuilding', exDept: 'Test ExDept', examCentre: 'Test ExamCentre',
  });
  await capturePage(page, 'School registration — administration');
  await next.click();

  await expect(next).toBeDisabled();
  await chooseFields(page, {
    province: 'Test Province', deptMunName: 'Test DeptMunName', localMunName: 'Test LocalMunName',
    ward: 'Test Ward', subPlace: 'Test SubPlace', region: 'Test Region', district: 'Test District', circuit: 'Test Circuit',
  });
  await capturePage(page, 'School registration — location');
  await next.click();

  await expect(next).toBeDisabled();
  await fillFields(page, {
    addressLine1: '10 Test Road', addressLine2: 'Test Campus', addressLine4: 'Test District',
    postCode: '1234', townshipVillage: 'Test TownshipVillage', townCity: 'Test TownCity', postAddress: 'PO Box 10',
  });
  await chooseFields(page, { addrInit: 'Test AddrInit', addressee: 'Test Addreessee' });
  await capturePage(page, 'School registration — address');
  await next.click();

  const register = page.getByRole('button', { name: 'Register School' });
  await expect(register).toBeDisabled();
  await chooseFields(page, { section: '21', noFeeSchool: 'No', urbanRuralEnum: 'Urban' });
  await fillFields(page, { sectionFunction: 'Test', quantile: '1', nodalArea: 'Test', allocation: 'Test', learners: '100', educators: '10' });
  // Going back and forth must retain prior inputs and still require a valid final step.
  await page.getByRole('button', { name: 'Previous' }).click();
  await expect(page.locator('input[name="addressLine1"]')).toHaveValue('10 Test Road');
  await next.click();
  await expect(page.locator('input[name="learners"]')).toHaveValue('100');
  await expect(register).toBeEnabled();
  await capturePage(page, 'School registration — learner and educator information');
  await register.click();
  await page.getByRole('alertdialog').last().getByRole('button', { name: 'No' }).click();
  await expect(page.getByRole('alertdialog')).toHaveCount(0);
  await expect(register).toBeEnabled();
  expect(db('SELECT COUNT(*) FROM institution WHERE nat_emis=' + sql(natEmis))).toBe('0');
  await register.click();
  const submission = page.waitForResponse(r => r.url().endsWith('/api/schools-verify/register_school') && r.request().method() === 'POST', { timeout: 30_000 });
  await confirm(page);
  const result = await submission;
  expect(result.status()).toBe(200);
  // PrimeNG 20 returns option.value directly. Verify no dropdown fields disappear
  // from the outgoing payload before the asynchronous registration is accepted.
  expect(result.request().postDataJSON()).toMatchObject({
    officialInstitutionName: name, natEmis, dataYear: String(new Date().getFullYear()),
    instStatus: 'OPEN', sector: 'Test Sector', typeDoE: 'Test TypeDoE', phasePED: 'Test PhasePED',
    specialisation: 'Test Specialisation', ownerLand: 'Test OwnerLand', ownerBuilding: 'Test OwnerBuilding',
    exDept: 'Test ExDept', examCentre: 'Test ExamCentre', province: 'Test Province',
    deptMunName: 'Test DeptMunName', localMunName: 'Test LocalMunName', ward: 'Test Ward',
    subPlace: 'Test SubPlace', region: 'Test Region', district: 'Test District', circuit: 'Test Circuit',
    addrInit: 'Test AddrInit', addressee: 'Test Addreessee', section: 'SECTION_21', noFeeSchool: 'NO',
    urbanRuralEnum: 'URBAN', learners: 100, educators: 10,
  });
  await expect(page.locator('input[name="officialInstitutionName"]')).toBeVisible();
  await expect(page.locator('input[name="officialInstitutionName"]')).toHaveValue('');
}

async function accredited(request: APIRequestContext, natEmis: string) {
  const response = await request.get('/api/schools-verify/find_accredited_institutions');
  expect(response.status()).toBe(200);
  const list = await response.json();
  expect(Array.isArray(list)).toBe(true);
  return list.some((school: any) => school.natEmis === natEmis);
}

for (const decision of ['approve', 'reject'] as const) {
  test('ordinary user completes school wizard and supervisor ' + decision + 's via the real UI', async ({ page, request, signIn }, info) => {
    test.setTimeout(150_000);
    const suffix = info.project.name === 'desktop' ? 'Desktop' : 'Mobile';
    const name = 'E2e Ui ' + (decision === 'approve' ? 'Approval ' : 'Rejection ') + suffix;
    const natEmis = (decision === 'approve' ? '9901' : '9902') + (suffix === 'Desktop' ? '00001' : '00002');
    const worker = await loginApi(request, 'worker');
    const supervisor = await loginApi(request, 'supervisor');
    const previousMailCount = await mailCount('supervisor@example.invalid', 'Approve registered school');

    await signIn('worker');
    await registerSchoolInBrowser(page, name, natEmis);
    await expect.poll(() => db('SELECT COUNT(*) FROM institution WHERE deleted=0 AND nat_emis=' + sql(natEmis)), { timeout: 30_000 }).toBe('1');
    const schoolId = Number(db('SELECT id FROM institution WHERE nat_emis=' + sql(natEmis)));
    expect(db('SELECT approval_status FROM institution WHERE id=' + schoolId)).toBe('5');
    expect(db('SELECT creator_user FROM institution WHERE id=' + schoolId)).toBe(String(worker.id));
    await expect.poll(() => db('SELECT COUNT(*) FROM task WHERE class_id=' + schoolId + ' AND completed=0 AND deleted=0'), { timeout: 30_000 }).toBe('1');
    const taskId = Number(db('SELECT id FROM task WHERE class_id=' + schoolId + ' AND completed=0 AND deleted=0'));
    const uuid = db('SELECT uuid FROM institution WHERE id=' + schoolId);
    expect(db('SELECT user_id FROM task WHERE id=' + taskId)).toBe(String(supervisor.id));
    await expect.poll(() => accredited(request, natEmis)).toBe(false);
    await expect.poll(() => mailCount('supervisor@example.invalid', 'Approve registered school'), { timeout: 30_000 }).toBeGreaterThan(previousMailCount);

    await page.locator('.logout-btn').click();
    await signIn('supervisor');
    // Follow the actual task URL returned by the supervisor's task service.
    const tasks = await getApi(request, 'schools-verify/find_tasks_by_user_id/' + supervisor.id, supervisor.token);
    const task = tasks.find((value: any) => value.id === taskId);
    expect(task?.url).toContain('uuid=' + uuid);
    expect(task?.url).toContain('task-id=' + taskId);
    await page.locator('a.layout-topbar-icon').filter({ has: page.locator('i.pi-bell') }).click();
    const taskLink = page.locator('a[href="' + task.url + '"]');
    await expect(taskLink).toBeVisible();
    await capturePage(page, 'Supervisor tasks');
    await taskLink.click();
    await expect(page.getByRole('heading', { name: 'School Approval' })).toBeVisible();
    await expect(page.getByText(natEmis, { exact: true })).toBeVisible();
    await capturePage(page, 'School approval');
    const reason = 'Test RejectReason';
    const response = page.waitForResponse(r => r.url().endsWith('/api/schools-verify/' + decision + '_institution'));
    if (decision === 'approve') {
      await page.getByRole('button', { name: 'Approve School' }).click();
      await confirm(page);
    } else {
      await page.getByRole('button', { name: 'Reject School' }).click();
      const dialog = page.getByRole('dialog', { name: 'Reject Reason' });
      await expect(dialog).toBeVisible();
      await capturePage(page, 'School rejection reason');
      await dialog.getByRole('button', { name: 'Submit' }).click();
      await expect(page.getByText('Please select at least one reject reason.')).toBeVisible();
      expect(db('SELECT approval_status FROM institution WHERE id=' + schoolId)).toBe('5');
      await dialog.getByRole('option', { name: reason, exact: true }).click();
      await dialog.getByRole('button', { name: 'Submit' }).click();
    }
    expect((await response).status()).toBe(200);
    await expect(page).toHaveURL(/#\/dashboard$/);
    expect(db('SELECT approval_status FROM institution WHERE id=' + schoolId)).toBe(decision === 'approve' ? '0' : '1');
    expect(db('SELECT completed+0 FROM task WHERE id=' + taskId)).toBe('1');
    if (decision === 'reject') {
      expect(db('SELECT COUNT(*) FROM institution_reject_reason ir JOIN reject_reason rr ON rr.id=ir.reject_reason_id WHERE ir.institution_id=' + schoolId + ' AND rr.description=' + sql(reason))).toBe('1');
    }
    await expect.poll(() => mailCount('worker@example.invalid', decision === 'approve' ? 'School Approved' : 'School Rejected', name), { timeout: 30_000 }).toBeGreaterThan(0);
    await expect.poll(() => accredited(request, natEmis)).toBe(decision === 'approve');
    await open(page, '');
    await page.getByPlaceholder('Search by Keyword').fill(name);
    await expect(page.locator('#searchSchool')).toHaveAttribute('aria-busy','false');
    const publicRow = page.locator('.school-result-card').filter({ hasText: new RegExp(name, "i") });
    if (decision === 'approve') {
      await expect(publicRow).toBeVisible();
    } else {
      await expect(publicRow).toHaveCount(0);
    }
  });
}

async function openReportAction(page: Page, row: Locator, action: string) {
  if (['View investigator', "View reporter's details", 'View investigation history'].includes(action)) {
    await row.getByRole('button', { name: 'More actions', exact: true }).click();
    await page.getByRole('menuitem', { name: action, exact: true }).click();
    await expect(page.getByRole('menu')).toBeHidden();
  } else {
    await row.getByRole('button', { name: action, exact: true }).click();
  }
}

async function inspectDialog(page: Page, row: Locator, button: string, title: string, contains: string) {
  await openReportAction(page, row, button);
  const dialog = page.getByRole('dialog', { name: title });
  await expect(dialog).toContainText(contains);
  await capturePage(page, title);
  await dialog.getByRole('button', { name: 'Ok' }).click();
  await expect(dialog).toBeHidden();
}

for (const kind of ['school', 'incident'] as const) {
  test('investigator views ' + kind + ' details, updates feedback and closes via UI', async ({ page, request, signIn }, info) => {
    const tag = info.project.name;
    const reportName = 'E2e Ui ' + kind + ' ' + tag;
    const reporter = 'ui-' + kind + '-' + tag + '@example.invalid';
    const endpoint = kind === 'school' ? 'report_bogus_institution' : 'report_incident';
    const table = kind === 'school' ? 'reported_institutions' : 'reported_incidents';
    const nameColumn = kind === 'school' ? 'institution_name' : 'description';
    const feedbackColumn = kind === 'school' ? 'reported_institution_id' : 'reported_incident_id';
    const feedbackEndpoint = kind === 'school' ? 'save_investigation' : 'save_incident_investigation';
    const data = kind === 'school'
      ? { instName: reportName, instKnownAs: 'Test', additionalInfo: 'Synthetic UI report', userName: 'Synthetic', userSurname: 'Reporter', userEmail: reporter, userCellNumber: '0710000000', instAddressLine1: '10 Test Road', instAddressLine2: 'Campus', instAddressLine3: '', instSuburb: 'Test Suburb', instPostalCode: '1234', cityName: 'Test TownCity' }
      : { reporterName: 'Synthetic', reporterSurname: 'Reporter', reporterEmail: reporter, reporterCellNumber: '0710000000', type: 'Other', date: '2026-01-01', time: '10:00', location: 'Test Campus', description: reportName, anonymous: false, image: '' };
    expect((await request.post('/api/schools-verify/' + endpoint, { data })).status()).toBe(200);
    await expect.poll(() => db('SELECT COUNT(*) FROM ' + table + ' WHERE ' + nameColumn + '=' + sql(reportName) + ' AND ref_number IS NOT NULL AND investigator_id IS NOT NULL'), { timeout: 30_000 }).toBe('1');
    const id = Number(db('SELECT id FROM ' + table + ' WHERE ' + nameColumn + '=' + sql(reportName)));
    const ref = db('SELECT ref_number FROM ' + table + ' WHERE id=' + id);
    const investigator = await loginApi(request, 'investigator');
    expect(db('SELECT investigator_id FROM ' + table + ' WHERE id=' + id)).toBe(String(investigator.id));
    await expect.poll(() => mailCount(reporter, (kind === 'school' ? 'Investigation Notification - Reference Number: ' : 'Incident Report Acknowledgment - Reference Number: ') + ref), { timeout: 30_000 }).toBeGreaterThan(0);

    await signIn('investigator');
    await open(page, 'dashboard/pages/' + (kind === 'school' ? 'my-reported-schools' : 'my-incidents'));
    const search = page.getByPlaceholder('Search Keyword');
    await search.fill(ref);
    const row = page.locator('p-table tbody tr').filter({ hasText: ref });
    await expect(row).toBeVisible();
    const detailsButton = kind === 'school' ? 'View school details' : 'View incident details';
    const detailsTitle = kind === 'school' ? 'Reported School Details' : 'Incident Details';
    const readActions = [detailsButton, 'More actions'];
    const actionNames = () => row.locator('.sv-row-actions button').evaluateAll(buttons => buttons.map(button => button.getAttribute('aria-label')));
    expect(await actionNames()).toEqual(['Provide investigation feedback', ...readActions]);
    await capturePage(page, kind === 'school' ? 'Pending reported schools' : 'Pending incidents');
    await inspectDialog(page, row, kind === 'school' ? 'View school details' : 'View incident details', kind === 'school' ? 'Reported School Details' : 'Incident Details', reportName);
    await inspectDialog(page, row, "View reporter's details", "Reporter's Details", reporter);
    await inspectDialog(page, row, 'View investigator', "Investigator's Details", 'investigator@example.invalid');
    await inspectDialog(page, row, 'View investigation history', 'Investigator Feedback History', 'No feedback available');

    const feedback = page.getByRole('dialog', { name: 'Investigator Feedback', exact: true });
    await row.getByRole('button', { name: 'Provide investigation feedback' }).click();
    await expect(feedback).toBeVisible();
    await expect(feedback.locator('p-select')).toContainText('Submitted');
    await feedback.getByRole('textbox', { name: 'Investigation feedback' }).fill('Abandoned edit');
    await feedback.getByRole('button', { name: 'Close', exact: true }).click();
    await expect(feedback).toBeHidden();
    expect(db('SELECT COUNT(*) FROM investigation WHERE ' + feedbackColumn + '=' + id)).toBe('0');
    await row.getByRole('button', { name: 'Provide investigation feedback' }).click();
    await expect(feedback.getByRole('textbox', { name: 'Investigation feedback' })).not.toHaveValue('Abandoned edit');
    await feedback.locator('p-select').click();
    await page.getByRole('option', { name: 'Under Investigation', exact: true }).click();
    await feedback.getByRole('textbox', { name: 'Investigation feedback' }).fill('   ');
    await feedback.getByRole('button', { name: 'Submit' }).click();
    await expect(page.getByText('Please enter feedback details')).toBeVisible();
    expect(db('SELECT COUNT(*) FROM investigation WHERE ' + feedbackColumn + '=' + id)).toBe('0');

    const first = 'Ui investigation notes ' + kind + ' ' + tag;
    await feedback.getByRole('textbox', { name: 'Investigation feedback' }).fill(first);
    await capturePage(page, 'Investigation feedback');
    let saved = page.waitForResponse(r => r.url().endsWith('/api/schools-verify/' + feedbackEndpoint));
    await feedback.getByRole('button', { name: 'Submit' }).click();
    expect((await saved).status()).toBe(200);
    await expect(feedback).toBeHidden();
    await expect(row).toContainText('Investigating');
    expect(db('SELECT status FROM ' + table + ' WHERE id=' + id)).toBe('1');
    expect(db('SELECT COUNT(*) FROM investigation WHERE ' + feedbackColumn + '=' + id + ' AND description=' + sql(first))).toBe('1');
    await inspectDialog(page, row, 'View investigation history', 'Investigator Feedback History', first);

    const final = 'Ui investigation closure ' + kind + ' ' + tag;
    await row.getByRole('button', { name: 'Provide investigation feedback' }).click();
    await feedback.locator('p-select').click();
    await page.getByRole('option', { name: 'Closed', exact: true }).click();
    await feedback.getByRole('textbox', { name: 'Investigation feedback' }).fill(final);
    saved = page.waitForResponse(r => r.url().endsWith('/api/schools-verify/' + feedbackEndpoint));
    await feedback.getByRole('button', { name: 'Submit' }).click();
    expect((await saved).status()).toBe(200);
    await expect(feedback).toBeHidden();
    await expect(row).toHaveCount(0);
    expect(db('SELECT status FROM ' + table + ' WHERE id=' + id)).toBe('3');
    expect(db('SELECT COUNT(*) FROM investigation WHERE ' + feedbackColumn + '=' + id + ' AND description=' + sql(final))).toBe('1');

    // Closed reports leave the pending list but all four read actions remain
    // available to the administrator in historical reporting, with no edit.
    await signIn('admin');
    await open(page, 'dashboard/pages/' + (kind === 'school' ? 'all-reported-schools' : 'all-reported-incidents'));
    await page.getByPlaceholder('Search Keyword').fill(ref);
    await expect(row).toContainText('Closed');
    expect(await actionNames()).toEqual(readActions);
    await capturePage(page, kind === 'school' ? 'All reported schools' : 'All incidents');
    await inspectDialog(page, row, detailsButton, detailsTitle, reportName);
    await inspectDialog(page, row, "View reporter's details", "Reporter's Details", reporter);
    await inspectDialog(page, row, 'View investigator', "Investigator's Details", 'investigator@example.invalid');
    await openReportAction(page, row, 'View investigation history');
    const history = page.getByRole('dialog', { name: 'Investigator Feedback History' });
    await expect(history).toContainText(first);
    await expect(history).toContainText(final);
    await capturePage(page, 'Closed investigation history');
  });
}
