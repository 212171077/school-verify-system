import {test,expect,open} from '../fixtures/test';
test('public bogus school report validates and submits all three steps',async({page,calls})=>{
 await open(page,'');const next=page.getByRole('button',{name:'Next',exact:true});
 await next.click();await expect(page.locator('#userName')).toBeVisible();
 for(const [id,value] of Object.entries({userName:'Synthetic',userSurname:'Tester',userEmail:'report@example.invalid',userCellNumber:'0710000000'}))await page.locator('#'+id).fill(value);
 await next.click();await expect(page.locator('#instName')).toBeVisible();
 for(const [id,value] of Object.entries({instName:'E2e Reported School',instKnownAs:'Test School',additionalInfo:'Synthetic test report'}))await page.locator('#'+id).fill(value);
 await next.click();await expect(page.locator('#instAddressLine1')).toBeVisible();
 for(const [id,value] of Object.entries({instAddressLine1:'10 Test Road',instAddressLine2:'Test Campus',instAddressLine3:'Test',cityName:'Test TownCity',instSuburb:'Test Suburb',instPostalCode:'1234'}))await page.locator('#'+id).fill(value);
 await page.getByRole('button',{name:'Submit',exact:true}).click();
 await expect.poll(()=>calls.find(c=>c.path.endsWith('/report_bogus_institution'))?.data.instName).toBe('E2e Reported School');
 await expect(page.locator('#userName')).toBeVisible();
});
test('school registration first step enables only after all required fields',async({page,signIn})=>{
 await signIn();await open(page,'dashboard/pages/add-school');const next=page.getByRole('button',{name:'Save and Continue'});
 await expect(next).toBeDisabled();
 for(const [key,value] of Object.entries({officialInstitutionName:'E2e Registration',natEmis:'123456789',telNum:'0110000000'}))await page.locator('input[name="'+key+'"]').fill(value);
 for(const [key,value] of Object.entries({dataYear:String(new Date().getFullYear()),instStatus:'Open',sector:'Test Sector',typeDoE:'Test TypeDoE',phasePED:'Test PhasePED',specialisation:'Test Specialisation'})){
  await page.locator('p-autoComplete[name="'+key+'"] input').fill(value);await page.getByRole('option',{name:value,exact:true}).click();
 }
 await page.locator('p-calendar[name="registrationDate"] button').click();
 await page.locator('.p-datepicker:visible .p-datepicker-today span[data-date]').click();
 await expect(next).toBeEnabled();await next.click();await expect(page.locator('input[name="paypointNo"]')).toBeVisible();
});
test('supervisor approval sends school and task identifiers',async({page,signIn,calls})=>{
 await signIn('supervisor');await open(page,'dashboard/pages/school-approval?uuid=e2e-seed-school&task-id=12');
 await page.getByRole('button',{name:'Approve School'}).click();
 await page.locator('.p-confirm-popup:visible').last().getByRole('button',{name:'Yes'}).click();
 await expect.poll(()=>calls.find(c=>c.path.endsWith('/approve_institution'))?.data.institutionId).toBe(1);
});
