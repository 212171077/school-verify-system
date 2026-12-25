import {test,expect,open,email,password} from '../fixtures/test';
test('password strength popup must not block pointer login (SV-001)',async({page})=>{
 await open(page,'login');await page.locator('#username').fill(email('admin'));await page.locator('#password').fill(password);await page.locator('#password').press('Tab');
 const button=page.getByRole('button',{name:'Log In'});
 // No force-click. Known current UI defect, checked independently of all keyboard-driven journeys.
 test.fail(true,'SV-001: hidden PrimeNG password-feedback overlay intercepts pointer clicks');
 await button.click({timeout:2500});await expect(page).toHaveURL(/#\/dashboard/);
});
