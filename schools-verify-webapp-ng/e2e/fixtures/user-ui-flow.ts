import { expectLatestToast } from './latest-toast';
import { capturePage } from './page-screenshots';
import { expect, Page } from '@playwright/test';

async function chooseAutocomplete(page:Page,id:string,value:string){
 const input=page.locator('#'+id);
 // Bring the field into the middle of the scrollable mobile dialog before
 // opening its overlay; scrolling a parent after opening dismisses PrimeNG.
 await input.evaluate(element=>element.scrollIntoView({block:'center',inline:'nearest'}));
 await expect(input).toHaveAttribute('aria-expanded','false');
 // Re-select an existing value using the actual dropdown button. Clearing a
 // pre-filled input schedules a separate delayed hide that can race the search.
 if(await input.inputValue()===value){
  await input.locator('..').locator('button.p-autocomplete-dropdown').click();
 }else{
  await input.fill(value);
 }
 await expect(input).toHaveAttribute('aria-expanded','true');
 const listId=await input.getAttribute('aria-controls');
 expect(listId).toBeTruthy();
 const option=page.locator('[id="'+listId+'"]').getByRole('option',{name:value,exact:true});
 await option.click();
 await expect(input).toHaveValue(value);
 await expect(input).toHaveAttribute('aria-expanded','false');
 await expect(option).toBeHidden();
}
async function toggleRole(page:Page,selector:string,name:string){
 const multiselect=page.locator(selector);
 await multiselect.locator('.p-multiselect-dropdown').click();
 const item=page.getByRole('option',{name,exact:true});
 await item.click();
 // Close by tapping an actual outside element; PrimeNG suppresses repeated
 // container clicks within 150ms and mobile taps may leave the input unfocused.
 await page.getByRole('heading',{name:'Provide User Details',exact:true}).click();
 await expect(item).toBeHidden();
}
export async function verifyRoleFilter(page:Page){
 await expect(page.getByRole('heading',{name:'Registered Users'})).toBeVisible();
 await toggleRole(page,'[data-testid="role-filter"]','ROLE_INV');
 const rows=page.locator('p-table tbody tr');
 await expect(rows.getByText('Investigator',{exact:true})).toBeVisible();
 // The administrator must disappear even when keyword search would otherwise match.
 const search=page.getByPlaceholder('Search Keyword');
 await search.fill('Admin');
 await expect(rows.getByText('Admin',{exact:true})).toHaveCount(0);
 await page.getByRole('button',{name:'Clear Filter',exact:true}).click();
 await expect(rows.getByText('Admin',{exact:true})).toBeVisible();
 await search.clear();
}

export async function exerciseUserCrud(page:Page,project:string,afterCreate?:()=>void|Promise<void>,afterUpdate?:()=>void|Promise<void>,afterDelete?:()=>void|Promise<void>){
 const form=page.locator('#mainForm');
 const submit=form.getByRole('button',{name:'Submit',exact:true});
 const email='ui-users-'+project+'@example.invalid';
 const surname='Ui'+project+'Created', revised='Ui'+project+'Updated';
 await expect(submit).toBeDisabled();
 await form.locator('#user-name').fill('Automation');
 await form.locator('#user-surname').fill(surname);
 await chooseAutocomplete(page,'user-title','Test Title');
 await chooseAutocomplete(page,'user-gender','Test Gender');
 await form.locator('#user-idNumber').fill(project==='desktop'?'9001010000410':'9001010000420');
 await form.locator('#user-email').fill('invalid-email');
 await form.locator('#user-cellNumber').fill('0710000000');
 await expect(submit).toBeDisabled();
 await form.locator('#user-email').fill(email);
 await toggleRole(page,'#mainForm p-multiselect','ROLE_INV');
 await expect(submit).toBeEnabled();
 await capturePage(page, 'Create user');
 const created=page.waitForResponse(r=>r.url().endsWith('/api/user/register_user')&&r.request().method()==='POST');
 await submit.click();
 expect((await created).status()).toBe(200);
 await expectLatestToast(page, 'User details updated successfully.');
 const search=page.getByPlaceholder('Search Keyword');
 await search.fill(surname);
 const rows=page.locator('p-table tbody tr');
 const row=rows.filter({hasText:email});
 await expect(row).toBeVisible();
 await expect(row).toContainText(surname);
 await afterCreate?.();
 await row.getByRole('button',{name:'View user details'}).click();
 const detail=page.getByRole('dialog').filter({hasText:email});
 await expect(detail).toBeVisible();
 await expect(detail).toContainText('ROLE_INV');
 await capturePage(page, 'User details');
 await detail.getByRole('button',{name:'Ok',exact:true}).click();
 await expect(detail).toBeHidden();

 await row.getByRole('button',{name:'Edit user'}).click();
 await expect(form.locator('#user-surname')).toHaveValue(surname);
 await capturePage(page, 'Edit user');
 await form.locator('#user-surname').fill(revised);
 await toggleRole(page,'#mainForm p-multiselect','ROLE_INV');
 await toggleRole(page,'#mainForm p-multiselect','ROLE_SPVS');
 await expect(submit).toBeEnabled();
 const updated=page.waitForResponse(r=>r.url().endsWith('/api/user/register_user')&&r.request().method()==='POST');
 await submit.click();
 expect((await updated).status()).toBe(200);
 await expectLatestToast(page, 'User details updated successfully.');
 await search.fill(revised);
 await expect(row).toBeVisible();
 await expect(row).toContainText(revised);
 await afterUpdate?.();

 await row.getByRole('button',{name:'Delete user'}).click();
 const confirmation=page.getByRole('alertdialog').last();
 await expect(confirmation).toBeVisible();
 const deleted=page.waitForResponse(r=>r.url().includes('/api/user/delete_user_by_id/')&&r.request().method()==='DELETE');
 await confirmation.getByRole('button',{name:'Yes',exact:true}).click();
 expect((await deleted).status()).toBe(200);
 await expectLatestToast(page, 'User deleted successfully.');
 await expect(row).toHaveCount(0);
 await afterDelete?.();
}

export async function exerciseOwnProfile(page:Page,project:string,oldPassword:string,newPassword:string){
 const email='profile-'+project+'@example.invalid', surname='ProfileUpdated'+project;
 await expect(page.getByRole('heading',{name:'My Profile'})).toBeVisible();
 await expect(page.getByText(email,{exact:true}).first()).toBeVisible();
 await capturePage(page, 'My profile');
 await page.getByRole('button',{name:'Edit profile',exact:true}).click();
 const profile=page.getByRole('dialog',{name:'Update Personal Info'});
 await expect(profile).toBeVisible();
 await expect(profile.locator('#profile-title')).toHaveValue('Test Title');
 await expect(profile.locator('#profile-gender')).toHaveValue('Test Gender');
 await capturePage(page, 'Edit profile');
 await chooseAutocomplete(page,'profile-title','Test Title');
 await chooseAutocomplete(page,'profile-gender','Test Gender');
 await profile.locator('#profile-surname').fill(surname);
 await profile.locator('#profile-cellNumber').fill('0720000000');
 const profileSubmit=profile.getByRole('button',{name:'Submit',exact:true});
 const updated=page.waitForResponse(r=>r.url().endsWith('/api/user/update_user_details')&&r.request().method()==='POST');
 await expect(profileSubmit).toBeEnabled();
 await profileSubmit.click();
 const profileResponse=await updated;
 expect(profileResponse.status()).toBe(200);
 await expectLatestToast(page, 'Your user details have been updated');
 expect(profileResponse.request().postDataJSON()).toMatchObject({title:{option:'Test Title'},gender:{option:'Test Gender'}});
 await expect(profile).toBeHidden();
 await expect(page.getByText(surname,{exact:true})).toBeVisible();

 // The password dialog must reject mismatched confirmation and send the old password for validation.
 await page.getByRole('button',{name:'Edit login details',exact:true}).click();
 const passwordDialog=page.getByRole('dialog',{name:'Update Login Details'});
 await expect(passwordDialog).toBeVisible();
 await capturePage(page, 'Change password dialog');
 const passwordSubmit=passwordDialog.getByRole('button',{name:'Submit',exact:true});
 await expect(passwordSubmit).toBeDisabled();
 await passwordDialog.locator('#profile-oldPass').fill(oldPassword);
 await passwordDialog.locator('#profile-newPass').fill(newPassword);
 await passwordDialog.locator('#profile-confirmPass').fill('Mismatch123@');
 await expect(passwordSubmit).toBeDisabled();
 await passwordDialog.locator('#profile-confirmPass').fill(newPassword);
 await expect(passwordSubmit).toBeEnabled();
 const changed=page.waitForResponse(r=>r.url().endsWith('/api/user/update_password')&&r.request().method()==='POST');
 await passwordSubmit.click();
 expect((await changed).status()).toBe(200);
 await expectLatestToast(page, 'Your login details have been updated');
 await expect(passwordDialog).toBeHidden();

 // Upload a generated 2x2 pixel PNG, not any personal image.
 const image=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAIAAAACCAIAAAD91JpzAAAAFklEQVR4nGNkYPjPwMDAxMDAwMDAAAALHwEDmIWXfgAAAABJRU5ErkJggg==','base64');
 const uploaded=page.waitForResponse(r=>r.url().endsWith('/api/user/update_profile_image')&&r.request().method()==='POST');
 await page.locator('#profileImageInput').setInputFiles({name:'synthetic-avatar.png',mimeType:'image/png',buffer:image});
 expect((await uploaded).status()).toBe(200);
 await expectLatestToast(page, 'Profile image updated successfully');
 const avatar=page.locator('#mainForm').getByRole('img',{name:'Profile Image',exact:true});
 await expect(avatar).toBeVisible();
 await expect.poll(()=>avatar.evaluate((img:HTMLImageElement)=>img.naturalWidth)).toBeGreaterThan(0);
}
