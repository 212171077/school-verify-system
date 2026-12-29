import { expectLatestToast } from '../fixtures/latest-toast';
import { capturePage, captureSection } from '../fixtures/page-screenshots';
import {test,expect,open,login,password,email,reported} from '../fixtures/test';
test('invalid credentials, successful login and logout',async({page,signIn})=>{
 await login(page,'admin','invalid');
 await expectLatestToast(page, /Sorry, we could not log you in/);
 // A quick repeat failure on the same page must replace the earlier error.
 const logIn = page.getByRole('button', {name:'Log In', exact:true});
 const rejected = page.waitForResponse(r => r.url().endsWith('/auth/login'));
 await expect(logIn).toBeEnabled();
 await logIn.press('Enter');
 expect((await rejected).status()).toBe(401);
 await expect(logIn).toBeEnabled();
 await expectLatestToast(page, /Sorry, we could not log you in/);
 await signIn();await expect(page.locator('.overview-box-value').first()).toHaveText('1');
 await capturePage(page, 'Dashboard');
 await page.locator('.logout-btn').click();await expect(page.getByRole('heading',{name:'Gauteng Department of Education'})).toBeVisible();
 expect(await page.evaluate(()=>sessionStorage.getItem('authToken'))).toBeNull();
});
test('forgot password returns to login',async({page,calls})=>{
 await open(page,'login');await page.getByText('Forgot Password?',{exact:true}).click();
 await expect(page.locator('#idNumber')).toBeVisible();
 await capturePage(page, 'Forgot password');
 await page.locator('#idNumber').fill('9001010000050');await page.locator('#email').fill(email('reset'));
 await page.getByRole('button',{name:'Submit'}).click();await expect(page.getByRole('button',{name:'Log In'})).toBeVisible();
 expect(calls.find(c=>c.path.endsWith('/forgot_password'))?.data.email).toBe(email('reset'));
});
test('first login forces password change',async({page,calls})=>{
 await login(page,'first-desktop',password); await expect(page.locator('#confirmPassword')).toBeVisible();
 await capturePage(page, 'First login password change');
 await page.locator('#password').fill('UpdatedPassword123@');await page.locator('#confirmPassword').fill('UpdatedPassword123@');await page.locator('#confirmPassword').press('Tab');
 await page.getByRole('button',{name:'Change Password'}).press('Enter');await expect(page.getByRole('heading',{name:'Gauteng Department of Education'})).toBeVisible();
 expect(calls.some(c=>c.path.endsWith('/change_password'))).toBeTruthy();
});
test('public school search filters results and opens details',async({page})=>{
 await open(page,'');const search=page.getByPlaceholder('Search by Keyword');await search.fill('E2e Seed School');
 const row=page.locator('.school-result-card').filter({hasText:'E2e Seed School'});await expect(row).toBeVisible();
 await captureSection(page.locator('#searchSchool'), 'Public school search results');
 await row.getByRole('button').click();await expect(page.locator('.p-dialog:visible')).toContainText('E2e Seed School');
 await capturePage(page, 'Public school details');
 await page.getByRole('button',{name:'Ok',exact:true}).click();await search.fill('not a school');await expect(row).toHaveCount(0);await expect(page.getByText('No schools found.',{exact:true})).toBeVisible();
});
test('public report status lookup',async({page})=>{
 await open(page,'');await page.locator('#referenceNumber').fill(reported.refNumber);
 await page.getByRole('button',{name:'Check Status'}).click();await expect(page.locator('.p-dialog:visible')).toContainText(reported.institutionName);
 await capturePage(page, 'Report tracking result');
});
test('public top achievers legacy link',async({page})=>{
 await open(page,'top-achievers');await expect(page.getByRole('heading',{name:'Gauteng Top Achievers'})).toBeVisible();
 await expect(page).toHaveURL(/#\/#topAchievers$/);
 await captureSection(page.locator('#topAchievers'), 'Top achievers');
});
for(const target of [
 {route:'all-schools',heading:'All Schools',row:'E2e Seed School'},
 {route:'user-management',heading:'Registered Users',row:'Admin'},
 {route:'my-profile',heading:'My Profile'},
 {route:'all-reported-schools',heading:'All Reported Schools',row:'E2e Report desktop'},
 {route:'my-reported-schools',heading:'Pending Reported Schools',row:'E2e Report desktop'},
 {route:'all-reported-incidents',heading:'All Reported Incidents',row:'Synthetic incident desktop'},
 {route:'my-incidents',heading:'Pending Reported Incidents',row:'Synthetic incident desktop'},
 {route:'add-school',heading:'Add School'},
]){
 test(target.heading+' renders seeded data',async({page,signIn})=>{
  await signIn(['my-reported-schools','my-incidents'].includes(target.route)?'investigator':'admin');await open(page,'dashboard/pages/'+target.route);
  await expect(page.getByRole('heading',{name:target.heading,exact:true})).toBeVisible();
  if(target.row){await page.getByPlaceholder('Search Keyword').fill(target.row);await expect(page.locator('p-table tbody').getByText(target.row,{exact:false}).first()).toBeVisible();}
  if(target.route==='add-school') await expect(page.getByRole('button',{name:'Save and Continue'})).toBeDisabled();
  await capturePage(page, target.heading);
  if (target.row && target.route !== 'user-management') {
   const incident = target.route.includes('incidents');
   const title = incident ? 'Incident Details' : target.route.includes('reported-schools') ? 'Reported School Details' : 'School Details';
   const row = page.locator('p-table tbody tr').filter({ hasText: target.row }).first();
   await row.getByRole('button', { name: incident ? 'View incident details' : 'View school details', exact: true }).click();
   const dialog = page.getByRole('dialog', { name: title, exact: true });
   await expect(dialog).toBeVisible();
   await capturePage(page, title);
   await dialog.getByRole('button', { name: 'Ok', exact: true }).click();
  }
 });
}
