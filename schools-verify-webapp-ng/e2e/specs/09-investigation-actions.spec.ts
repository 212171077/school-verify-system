import { type Locator, type Page } from '@playwright/test';
import { capturePage } from '../fixtures/page-screenshots';
import { test, expect, open } from '../fixtures/test';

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
  const dialog = page.getByRole('dialog', { name: title, exact: true });
  await expect(dialog).toBeVisible();
  await expect(dialog).toContainText(contains);
  await dialog.getByRole('button', { name: 'Ok', exact: true }).click();
  await expect(dialog).toBeHidden();
}

for (const kind of ['school', 'incident'] as const) {
  const school = kind === 'school';
  const allRoute = school ? 'all-reported-schools' : 'all-reported-incidents';
  const pendingRoute = school ? 'my-reported-schools' : 'my-incidents';
  const allApi = school ? 'find_all_reported_institution' : 'find_all_incidents';
  const pendingApi = school ? 'find_open_reported_institution' : 'find_my_open_incidents';
  const feedbackApi = school ? 'save_investigation' : 'save_incident_investigation';
  const detailsButton = school ? 'View school details' : 'View incident details';
  const detailsTitle = school ? 'Reported School Details' : 'Incident Details';
  const readActions = [detailsButton, 'More actions'];

  test('every ' + kind + ' row action opens the correct record and investigator feedback persists', async ({ page, signIn, calls }) => {
    test.setTimeout(test.info().timeout + 60000);
    const ref = school ? 'E2E-ACTION-SCHOOL' : 'E2E-ACTION-INCIDENT';
    const recordName = school ? 'Synthetic Action School' : 'Synthetic Action Incident';
    const record = {
      id: 77, refNumber: ref, institutionName: recordName, type: 'Other',
      description: recordName, knownAs: 'Action Test', location: 'Synthetic Campus',
      status: 'Submitted', createDate: '2026-01-01', date: '2026-01-01', time: '10:00',
      reporterName: 'Synthetic', reporterSurname: 'Reporter',
      reporterEmail: 'action-reporter@example.invalid',
      investigatorName: 'Synthetic', investigatorSurname: 'Investigator',
      investigatorEmail: 'action-investigator@example.invalid',
      investigatorFeedback: '',
      investigationList: [] as { feedbackDetails: string; createDate: string }[],
    };

    // Use a uniquely identifiable record, not the generic seeded row. Supply
    // only the investigation list/read response here; feedback writes still run
    // through the fixture's role-aware mock, and their payload is asserted below.
    await page.route(url => {
      const path = url.pathname.replace(/\/$/, '');
      return path.endsWith('/' + allApi) || path.includes('/' + pendingApi + '/');
    }, async route => {
      const path = new URL(route.request().url()).pathname.replace(/\/$/, '');
      const pending = path.includes('/' + pendingApi + '/');
      const header = route.request().headers().authorization;
      if (!['Bearer synthetic-test-token-3', 'Bearer synthetic-test-token-1'].includes(header)) {
        return route.fulfill({ status: 403, json: { message: 'Access denied' } });
      }
      return route.fulfill({ json: pending && record.status === 'Closed' ? [] : [record] });
    });
    await page.route(url => url.pathname.endsWith('/' + feedbackApi), async route => {
      const request = route.request();
      if (request.method() === 'POST' && request.headers().authorization === 'Bearer synthetic-test-token-3') {
        const data = request.postDataJSON();
        record.status = data.status;
        record.investigatorFeedback = data.feedbackDetails;
        record.investigationList.push({ feedbackDetails: data.feedbackDetails, createDate: '2026-01-01' });
      }
      await route.fallback();
    });

    const row = page.locator('p-table tbody tr').filter({ hasText: ref });
    const actionNames = () => row.locator('.sv-row-actions button').evaluateAll(buttons => buttons.map(btn => btn.getAttribute('aria-label')));
    const assertReadActions = async (history: string) => {
      await inspectDialog(page, row, detailsButton, detailsTitle, recordName);
      await inspectDialog(page, row, 'View investigator', "Investigator's Details", record.investigatorEmail);
      await inspectDialog(page, row, "View reporter's details", "Reporter's Details", record.reporterEmail);
      await inspectDialog(page, row, 'View investigation history', 'Investigator Feedback History', history);
    };

    await signIn('admin');
    await open(page, 'dashboard/pages/' + allRoute);
    await expect(row).toBeVisible();
    expect(await actionNames()).toEqual(readActions);
    await assertReadActions('No feedback available');
    await expect(row.getByRole('button', { name: 'Provide investigation feedback' })).toHaveCount(0);

    // The API allows an administrator to read their own pending report, but
    // requires ROLE_INV to save feedback. A legacy assigned row must not
    // expose a dead pencil button on the direct pending route.
    await open(page, 'dashboard/pages/' + pendingRoute);
    await expect(row).toBeVisible();
    expect(await actionNames()).toEqual(readActions);
    await expect(row.getByRole('button', { name: 'Provide investigation feedback' })).toHaveCount(0);

    await signIn('investigator');
    await open(page, 'dashboard/pages/' + pendingRoute);
    await expect(row).toBeVisible();
    expect(await actionNames()).toEqual(['Provide investigation feedback', ...readActions]);
    await assertReadActions('No feedback available');

    const edit = row.getByRole('button', { name: 'Provide investigation feedback', exact: true });
    const feedback = page.getByRole('dialog', { name: 'Investigator Feedback', exact: true });
    const note = feedback.getByRole('textbox', { name: 'Investigation feedback' });
    const submit = feedback.getByRole('button', { name: 'Submit', exact: true });
    const savedCalls = () => calls.filter(call => call.path.endsWith('/' + feedbackApi));

    await edit.click();
    await expect(feedback).toBeVisible();
    await expect(feedback.locator('p-select')).toContainText('Submitted');
    await note.fill('Abandoned edit');
    await feedback.getByRole('button', { name: 'Close', exact: true }).click();
    await expect(feedback).toBeHidden();
    expect(savedCalls()).toHaveLength(0);

    await edit.click();
    await expect(note).toHaveValue('');
    await feedback.locator('p-select').click();
    await page.getByRole('option', { name: 'Under Investigation', exact: true }).click();
    await note.fill('   ');
    await submit.click();
    await expect(page.getByText('Please enter feedback details', { exact: true })).toBeVisible();
    expect(savedCalls()).toHaveLength(0);

    const first = 'First investigation action check';
    await note.fill(first);
    await capturePage(page, kind + ' feedback edit');
    await submit.click();
    await expect(feedback).toBeHidden();
    await expect(row).toContainText('Investigating');
    expect(savedCalls()).toHaveLength(1);
    expect(savedCalls()[0].data).toEqual({
      [school ? 'reportedInstitutionId' : 'incidentId']: record.id,
      feedbackDetails: first, status: 'Under Investigation',
    });
    await inspectDialog(page, row, 'View investigation history', 'Investigator Feedback History', first);

    await edit.click();
    await expect(feedback.locator('p-select')).toContainText('Under Investigation');
    await expect(note).toHaveValue(first);
    await feedback.locator('p-select').click();
    await page.getByRole('option', { name: 'Closed', exact: true }).click();
    const final = 'Investigation action closed';
    await note.fill(final);
    await submit.click();
    await expect(feedback).toBeHidden();
    await expect(row).toHaveCount(0);
    expect(savedCalls()).toHaveLength(2);
    expect(savedCalls()[1].data).toEqual({
      [school ? 'reportedInstitutionId' : 'incidentId']: record.id,
      feedbackDetails: final, status: 'Closed',
    });

    await open(page, 'dashboard/pages/' + allRoute);
    await expect(row).toContainText('Closed');
    expect(await actionNames()).toEqual(readActions);
    await assertReadActions(final);
    await openReportAction(page, row, 'View investigation history');
    const history = page.getByRole('dialog', { name: 'Investigator Feedback History', exact: true });
    await expect(history).toContainText(first);
    await expect(history).toContainText(final);
    await capturePage(page, kind + ' closed investigation history');
    await history.getByRole('button', { name: 'Ok', exact: true }).click();
    await expect(history).toBeHidden();
  });
}
