import {test,expect,open,db,sql,loginApi,password,mailCount} from '../fixtures/test';
import {exerciseOwnProfile,exerciseUserCrud,verifyRoleFilter} from '../../e2e/fixtures/user-ui-flow';

test('registered users role filter uses persisted account roles and restores the full list',async({page,signIn})=>{
 await signIn('admin');await open(page,'dashboard/pages/user-management');await verifyRoleFilter(page);
});

test('admin creates, views, edits user roles and deletes a user through the real UI',async({page,signIn},info)=>{
 const email='ui-users-'+info.project.name+'@example.invalid';
 const userId=()=>Number(db('SELECT id FROM users WHERE email='+sql(email)));
 const roles=(id:number)=>db('SELECT r.code FROM user_roles ur JOIN role r ON ur.role_id=r.id WHERE ur.user_id='+id+' ORDER BY r.code').split('\n');
 await signIn('admin');await open(page,'dashboard/pages/user-management');
 await exerciseUserCrud(page,info.project.name,async()=>{
  expect(userId()).toBeGreaterThan(0);
  expect(roles(userId())).toEqual(['ROLE_INV','ROLE_USER']);
  await expect.poll(()=>mailCount(email,'School Verify Account Created'),{timeout:30000}).toBeGreaterThan(0);
 },()=>{
  expect(db('SELECT surname FROM users WHERE id='+userId())).toBe('Ui'+info.project.name+'Updated');
  expect(roles(userId())).toEqual(['ROLE_SPVS','ROLE_USER']);
 },()=>{
  expect(db('SELECT deleted+0 FROM users WHERE id='+userId())).toBe('1');
 });
});

test('ordinary user updates own profile, changes password and uploads image through real UI',async({page,request,signIn},info)=>{
 const tag=info.project.name,alias='profile-'+tag,email=alias+'@example.invalid',newPassword='ChangedProfile123@';
 const before=await loginApi(request,alias);
 expect(before.roles).toEqual(['ROLE_USER']);
 await signIn(alias);await open(page,'dashboard/pages/my-profile');
 await exerciseOwnProfile(page,tag,password,newPassword);
 expect(db('SELECT surname FROM users WHERE email='+sql(email))).toBe('ProfileUpdated'+tag);
 expect(db('SELECT cell_number FROM users WHERE email='+sql(email))).toBe('0720000000');
 expect(db('SELECT t.description FROM users u JOIN title t ON u.title_id=t.id WHERE u.email='+sql(email))).toBe('Test Title');
 expect(db('SELECT g.description FROM users u JOIN gender g ON u.gender_id=g.id WHERE u.email='+sql(email))).toBe('Test Gender');
 expect(db('SELECT COUNT(*) FROM users WHERE email='+sql(email)+' AND image IS NOT NULL')).toBe('1');
 const after=await loginApi(request,alias,newPassword);
 expect(after.id).toBe(before.id);
 expect(after.roles).toEqual(['ROLE_USER']);
});
