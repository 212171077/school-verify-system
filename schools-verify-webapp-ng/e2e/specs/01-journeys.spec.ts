import {test,expect,open,login,password,email,reported} from '../fixtures/test';
test('invalid credentials, successful login and logout',async({page,signIn})=>{
 await login(page,'admin','invalid');await expect(page.getByText(/Sorry, we could not log you in/)).toBeVisible();
 await signIn();await expect(page.locator('.overview-box-value').first()).toHaveText('1');
 await page.locator('.logout-btn').click();await expect(page.getByRole('heading',{name:'Gauteng Department of Education'})).toBeVisible();
 expect(await page.evaluate(()=>sessionStorage.getItem('authToken'))).toBeNull();
});
test('forgot password returns to login',async({page,calls})=>{
 await open(page,'login');await page.getByText('Forgot Password?',{exact:true}).click();
 await page.locator('#idNumber').fill('9001010000050');await page.locator('#email').fill(email('reset'));
 await page.getByRole('button',{name:'Submit'}).click();await expect(page.getByRole('button',{name:'Log In'})).toBeVisible();
 expect(calls.find(c=>c.path.endsWith('/forgot_password'))?.data.email).toBe(email('reset'));
});
test('first login forces password change',async({page,calls})=>{
 await login(page,'first-desktop',password); await expect(page.locator('#confirmPassword')).toBeVisible();
 await page.locator('#password').fill('UpdatedPassword123@');await page.locator('#confirmPassword').fill('UpdatedPassword123@');await page.locator('#confirmPassword').press('Tab');
 await page.getByRole('button',{name:'Change Password'}).press('Enter');await expect(page.getByRole('heading',{name:'Gauteng Department of Education'})).toBeVisible();
 expect(calls.some(c=>c.path.endsWith('/change_password'))).toBeTruthy();
});
test('public school search filters results and opens details',async({page})=>{
 await open(page,'');const search=page.getByPlaceholder('Search by Keyword');await search.fill('E2e Seed School');
 const row=page.locator('p-table tbody tr').filter({hasText:'E2e Seed School'});await expect(row).toBeVisible();
 await row.getByRole('button').click();await expect(page.locator('.p-dialog:visible')).toContainText('E2e Seed School');
 await page.getByRole('button',{name:'Ok',exact:true}).click();await search.fill('not a school');await expect(row).toHaveCount(0);
});
test('public report status lookup',async({page})=>{
 await open(page,'');await page.locator('#referenceNumber').fill(reported.refNumber);
 await page.getByRole('button',{name:'Check Status'}).click();await expect(page.locator('.p-dialog:visible')).toContainText(reported.institutionName);
});
test('public top achievers page',async({page})=>{
 await open(page,'top-achievers');await expect(page.getByRole('heading',{name:'Gauteng Top Achievers'})).toBeVisible();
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
 });
}
