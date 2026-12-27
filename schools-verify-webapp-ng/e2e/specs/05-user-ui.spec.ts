import {test,expect,open,password} from '../fixtures/test';
import {exerciseOwnProfile,exerciseUserCrud,verifyRoleFilter} from '../fixtures/user-ui-flow';

test('registered users can be filtered by their actual assigned roles',async({page,signIn})=>{
 await signIn('admin');await open(page,'dashboard/pages/user-management');await verifyRoleFilter(page);
});

test('admin creates, views, edits roles and removes a user via the UI',async({page,signIn},info)=>{
 await signIn('admin');await open(page,'dashboard/pages/user-management');
 await exerciseUserCrud(page,info.project.name);
});

test('an ordinary user receives their own role, can update their profile and is denied admin UI',async({page,signIn},info)=>{
 const tag=info.project.name;
 await signIn('profile-'+tag);
 const session=await page.evaluate(()=>JSON.parse(sessionStorage.getItem('user')!));
 expect(session.roles).toEqual(['ROLE_USER']);
 const menu=await page.evaluate(()=>sessionStorage.getItem('userMenus'));
 expect(menu).not.toContain('user-management');
 await open(page,'dashboard/pages/my-profile');
 await exerciseOwnProfile(page,tag,password,'ChangedProfile123@');
 // This is a deliberate unauthorized route visit rather than reliance on a hidden menu.
 await open(page,'dashboard/pages/user-management');
 await expect(page).toHaveURL(/#\/access/);
});
