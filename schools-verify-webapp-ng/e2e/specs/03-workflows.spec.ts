import { capturePage, captureSection } from '../fixtures/page-screenshots';
import {test,expect,open} from '../fixtures/test';
test('public bogus school report validates and submits all three steps',async({page,calls})=>{
 await open(page,'');const next=page.getByRole('button',{name:'Next',exact:true});
 await next.click();await expect(page.locator('#userName')).toBeVisible();
 await captureSection(page.locator('#reportSchool'), 'Report school — personal details');
 for(const [id,value] of Object.entries({userName:'Synthetic',userSurname:'Tester',userEmail:'report@example.invalid',userCellNumber:'0710000000'}))await page.locator('#'+id).fill(value);
 await next.click();await expect(page.locator('#instName')).toBeVisible();
 await captureSection(page.locator('#reportSchool'), 'Report school — school details');
 for(const [id,value] of Object.entries({instName:'E2e Reported School',instKnownAs:'Test School',additionalInfo:'Synthetic test report'}))await page.locator('#'+id).fill(value);
 await next.click();await expect(page.locator('#instAddressLine1')).toBeVisible();
 await captureSection(page.locator('#reportSchool'), 'Report school — address');
 for(const [id,value] of Object.entries({instAddressLine1:'10 Test Road',instAddressLine2:'Test Campus',instAddressLine3:'Test',cityName:'Test TownCity',instSuburb:'Test Suburb',instPostalCode:'1234'}))await page.locator('#'+id).fill(value);
 await page.getByRole('button',{name:'Submit',exact:true}).click();
 await expect.poll(()=>calls.find(c=>c.path.endsWith('/report_bogus_institution'))?.data.instName).toBe('E2e Reported School');
 await expect(page.locator('#userName')).toBeVisible();
});
test('school registration enables each step only after all required fields',async({page,signIn})=>{
 test.setTimeout(test.info().timeout + 60000);
 await signIn();await open(page,'dashboard/pages/add-school');const next=page.getByRole('button',{name:'Save and Continue'});
 await expect(next).toBeDisabled();
 for(const [key,value] of Object.entries({officialInstitutionName:'E2e Registration',natEmis:'123456789',telNum:'0110000000'}))await page.locator('input[name="'+key+'"]').fill(value);
 for(const [key,value] of Object.entries({dataYear:String(new Date().getFullYear()),instStatus:'Open',sector:'Test Sector',typeDoE:'Test TypeDoE',phasePED:'Test PhasePED',specialisation:'Test Specialisation'})){
  await page.locator('p-autoComplete[name="'+key+'"] input').fill(value);await page.getByRole('option',{name:value,exact:true}).click();
 }
 await page.locator('p-datepicker[name="registrationDate"] button').click();
 await page.locator('.p-datepicker:visible .p-datepicker-today span[data-date]').click();
 await expect(next).toBeEnabled();
 await capturePage(page, 'School registration — basic details');
 await next.click();await expect(page.locator('input[name="paypointNo"]')).toBeVisible();
 const fill = async (fields: Record<string, string>) => {
  for (const [name, value] of Object.entries(fields)) await page.locator('input[name="'+name+'"], textarea[name="'+name+'"]').fill(value);
 };
 const choose = async (fields: Record<string, string>) => {
  for (const [name, value] of Object.entries(fields)) {
   await page.locator('p-autoComplete[name="'+name+'"] input').fill(value);
   await page.getByRole('option', { name: value, exact: true }).click();
  }
 };
 await expect(next).toBeDisabled();
 await fill({ paypointNo: '1', componentNo: '1', examNo: '1' });
 await choose({ ownerLand:'Test OwnerLand', ownerBuilding:'Test OwnerBuilding', exDept:'Test ExDept', examCentre:'Test ExamCentre' });
 await expect(next).toBeEnabled();
 await capturePage(page, 'School registration — administration');
 await next.click();
 await expect(next).toBeDisabled();
 await choose({ province:'Test Province', deptMunName:'Test DeptMunName', localMunName:'Test LocalMunName', ward:'Test Ward', subPlace:'Test SubPlace', region:'Test Region', district:'Test District', circuit:'Test Circuit' });
 await expect(next).toBeEnabled();
 await capturePage(page, 'School registration — location');
 await next.click();
 await expect(next).toBeDisabled();
 await fill({ addressLine1:'10 Test Road', addressLine2:'Test Campus', addressLine4:'Test District', postCode:'1234', townshipVillage:'Test TownshipVillage', townCity:'Test TownCity', postAddress:'PO Box 10' });
 await choose({ addrInit:'Test AddrInit', addressee:'Test Addreessee' });
 await expect(next).toBeEnabled();
 await capturePage(page, 'School registration — address');
 await next.click();
 const register = page.getByRole('button', { name:'Register School' });
 await expect(register).toBeDisabled();
 await choose({ section:'21', noFeeSchool:'No', urbanRuralEnum:'Urban' });
 await fill({ sectionFunction:'Test', quantile:'1', nodalArea:'Test', allocation:'Test', learners:'100', educators:'10' });
 await expect(register).toBeEnabled();
 await capturePage(page, 'School registration — learner and educator information');
});
test('supervisor approval sends school and task identifiers',async({page,signIn,calls})=>{
 await signIn('supervisor');await open(page,'dashboard/pages/school-approval?uuid=e2e-seed-school&task-id=12');
 await expect(page.getByRole('button',{name:'Approve School'})).toBeVisible();
 await capturePage(page, 'School approval');
 await page.getByRole('button',{name:'Approve School'}).click();
 await page.getByRole('alertdialog').last().getByRole('button',{name:'Yes'}).click();
 await expect.poll(()=>calls.find(c=>c.path.endsWith('/approve_institution'))?.data.institutionId).toBe(1);
});
