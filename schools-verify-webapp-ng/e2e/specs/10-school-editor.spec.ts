import { test, expect, open, school } from '../fixtures/test';
import { capturePage } from '../fixtures/page-screenshots';
import { expectLatestToast } from '../fixtures/latest-toast';

test('admin submits school edit for approval, handles conflicts and cancellation, and deletes via the real actions', async ({page,signIn,calls}) => {
  await signIn('admin');
  await open(page,'dashboard/pages/all-schools');
  const row = page.locator('p-table tbody tr').filter({hasText: school.name});
  await expect(row.getByRole('button')).toHaveCount(3);
  await row.getByRole('button',{name:'Edit school',exact:true}).click();
  const editor = page.getByRole('dialog',{name:'Edit school',exact:true});
  const name = editor.getByLabel('Official school name');
  await expect(name).toHaveValue(school.name);
  await expect(editor.getByRole('button',{name:'Submit for approval'})).toBeDisabled();
  await name.fill('Cancelled edit');
  await editor.getByRole('button',{name:'Cancel',exact:true}).click();
  await expect(editor).toHaveCount(0);
  expect(calls.filter(call=>call.method==='PATCH')).toHaveLength(0);
  await expect(row).toBeVisible();

  await row.getByRole('button',{name:'Edit school',exact:true}).click();
  await expect(name).toHaveValue(school.name);
  await capturePage(page,'Edit school — existing details');
  const newName='Updated E2e School';
  await name.fill(newName);
  await editor.getByLabel('NAT EMIS').fill('duplicate');
  await editor.getByRole('button',{name:'Submit for approval'}).click();
  await expect(editor.getByRole('alert')).toContainText('NATEMIS already registered');
  await expect(name).toHaveValue(newName);
  await editor.getByLabel('NAT EMIS').fill(school.natEmis);
  await editor.getByLabel('Telephone number').fill('0111234567');
  await editor.getByRole('button',{name:'Address',exact:true}).click();
  await expect(editor.getByLabel('Address line 1',{exact:true})).toHaveValue('10 Test Road');
  await editor.getByLabel('Address line 1',{exact:true}).fill('11 Updated Road');
  await editor.getByRole('button',{name:'Administration',exact:true}).click();
  await expect(editor.getByLabel('Number of learners')).toHaveValue('100');
  await editor.getByLabel('Number of learners').fill('120');
  await editor.getByRole('button',{name:'Submit for approval'}).click();
  await expect(editor).toHaveCount(0);
  await expectLatestToast(page,/School update submitted for approval/);
  const updated = page.locator('p-table tbody tr').filter({hasText:newName});
  await expect(updated.getByText('0111234567')).toBeVisible();
  const patch = calls.filter(call=>call.method==='PATCH').at(-1)!;
  expect(patch.path).toBe('/api/schools-verify/school_editor/1');
  expect(patch.data).toEqual({officialInstitutionName:newName,telNum:'0111234567',addressLine1:'11 Updated Road',learners:120});
  expect(calls.some(call=>call.path.endsWith('/register_school'))).toBeFalsy();
  await expect(updated.getByText('Pending approval')).toBeVisible();
  await expect(updated.getByRole('button',{name:'Edit school',exact:true})).toBeDisabled();
  await open(page,'');
  await page.getByPlaceholder('Search by Keyword').fill(newName);
  await expect(page.locator('p-table tbody').getByText(newName,{exact:true})).toHaveCount(0);
  await open(page,'dashboard/pages/all-schools');
  await expect(updated.getByText('Pending approval')).toBeVisible();
  await updated.getByRole('button',{name:'Delete school',exact:true}).click();
  const confirmation=page.getByRole('alertdialog');
  await confirmation.getByRole('button',{name:'No',exact:true}).click();
  expect(calls.filter(call=>call.method==='DELETE')).toHaveLength(0);
  await expect(updated).toBeVisible();
  await updated.getByRole('button',{name:'Delete school',exact:true}).click();
  await capturePage(page,'Delete school — confirmation');
  await confirmation.getByRole('button',{name:'Yes',exact:true}).click();
  await expectLatestToast(page,/school has been deleted/);
  await expect(updated).toHaveCount(0);
});

for (const role of ['supervisor','investigator']) {
  test(role+' can view but cannot edit or delete school records',async({page,signIn})=>{
    await signIn(role);
    await open(page,'dashboard/pages/all-schools');
    const row=page.locator('p-table tbody tr').filter({hasText:school.name});
    await expect(row.getByRole('button')).toHaveCount(1);
    await row.getByRole('button',{name:'View school details'}).click();
    await expect(page.getByRole('dialog',{name:'School Details'})).toBeVisible();
    await page.getByRole('dialog',{name:'School Details'}).getByRole('button',{name:'Ok',exact:true}).click();
    await expect(page.getByRole('dialog',{name:'School Details'})).toHaveCount(0);
  });
}
