import { capturePage } from '../../e2e/fixtures/page-screenshots';
import {test,expect,open,db,sql,password,email,loginApi,getApi,mailCount,screenshot} from '../fixtures/test';
test('real JWT, dashboard and logout',async({page,request,signIn},info)=>{
 await signIn('admin');const token=await page.evaluate(()=>sessionStorage.getItem('authToken')!);expect(token.split('.')).toHaveLength(3);
 const stats=await getApi(request,'schools-verify/get_dashboard_statistics',token);expect(stats.totalSchools).toBeGreaterThan(0);
 await expect(page.locator('.overview-box-value').first()).not.toHaveText('0');await screenshot(page,'live-dashboard',info);
 await page.locator('.logout-btn').click();await expect(page.getByRole('heading',{name:'Gauteng Department of Education'})).toBeVisible();
 expect(await page.evaluate(()=>sessionStorage.getItem('authToken'))).toBeNull();
});
test('role authorization using signed tokens and denied unauthenticated access',async({request})=>{
 for(const [alias,role] of [['admin','ROLE_ADMIN'],['supervisor','ROLE_SPVS'],['investigator','ROLE_INV'],['worker','ROLE_USER']]){
  const session=await loginApi(request,alias);expect(session.roles).toContain(role);
  const result=await request.get('/api/user/find_all_user_details',{headers:{Authorization:'Bearer '+session.token}});
  if(alias==='admin')expect(result.status()).toBe(200);else expect([401,403]).toContain(result.status());
 }
 expect([401,403]).toContain((await request.get('/api/user/find_all_user_details')).status());
});
test('first login changes real password',async({page,request},info)=>{
 const alias='first-'+info.project.name;await open(page,'login');await expect(page.locator('#username')).toBeVisible();await capturePage(page, 'Login');await page.locator('#username').fill(email(alias));await page.locator('#password').fill(password);await page.locator('#password').press('Tab');
 await page.getByRole('button',{name:'Log In'}).press('Enter');await expect(page.locator('#confirmPassword')).toBeVisible();
 await capturePage(page, 'First login password change');
 await page.locator('#password').fill('ChangedPassword123@');await page.locator('#confirmPassword').fill('ChangedPassword123@');await page.locator('#confirmPassword').press('Tab');
 await page.getByRole('button',{name:'Change Password'}).press('Enter');await expect(page.getByRole('heading',{name:'Gauteng Department of Education'})).toBeVisible();
 expect(db('SELECT change_password+0 FROM users WHERE email='+sql(email(alias)))).toBe('0');
 expect((await loginApi(request,alias,'ChangedPassword123@')).changePassword).toBe(false);
 await expect.poll(()=>mailCount(email(alias),'Password Updated Successfully'),{timeout:30000}).toBeGreaterThan(0);
});
test('password reset persists and sends captured email',async({page,request},info)=>{
 const alias='reset-'+info.project.name,recipient=email(alias),id=info.project.name==='desktop'?'9001010000050':'9001010000060';
 const before=db('SELECT password FROM users WHERE email='+sql(recipient));
 await open(page,'login');await page.getByText('Forgot Password?',{exact:true}).click();await expect(page.locator('#idNumber')).toBeVisible();await capturePage(page, 'Forgot password');await page.locator('#idNumber').fill(id);await page.locator('#email').fill(recipient);
 await page.getByRole('button',{name:'Submit'}).click();await expect.poll(()=>db('SELECT password FROM users WHERE email='+sql(recipient))).not.toBe(before);
 expect(db('SELECT change_password+0 FROM users WHERE email='+sql(recipient))).toBe('1');
 await expect.poll(()=>mailCount(recipient,'New Password for Your Account'),{timeout:30000}).toBeGreaterThan(0);
 // Reset reads users in a separate request without accessing their lazy roles.
 // An admin list immediately afterwards must still return valid role DTOs.
 const admin=await loginApi(request,'admin');
 const users=await getApi(request,'user/find_all_user_details',admin.token);
 expect(users.find((user:any)=>user.email===recipient)?.changePassword).toBe(true);
 expect(users.find((user:any)=>user.email==='admin@example.invalid')?.roles)
  .toEqual(expect.arrayContaining([expect.objectContaining({name:'ROLE_ADMIN'})]));
});
