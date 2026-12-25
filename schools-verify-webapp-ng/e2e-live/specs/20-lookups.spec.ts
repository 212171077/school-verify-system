import {test,db,sql,expect,loginApi,getApi,postApi} from '../fixtures/test';
import {lookups} from '../../e2e/fixtures/lookups';
import {lookupCrud} from '../../e2e/fixtures/lookup-flow';
for(const spec of lookups.filter(x=>x.entity!=='RejectReason')) test(spec.heading+' real database CRUD',async({page,signIn},info)=>{
 await signIn('admin'); await lookupCrud(page,spec,info.project.name==='desktop'?'D':'M',(description,count)=>{
  expect(db('SELECT COUNT(*) FROM '+spec.table+' WHERE description='+sql(description))).toBe(String(count));
 });
});

test('Reject Reason loads seeded records from real database',async({page,signIn})=>{
 await signIn('admin');await page.goto('/#/dashboard/pages/lookups/reject-reason');
 await expect(page.getByRole('heading',{name:'Reject Reason',exact:true})).toBeVisible();
 await expect(page.locator('p-table tbody').getByText('Test RejectReason',{exact:true})).toBeVisible();
});
test('Reject Reason creation persists the record (SV-002)',async({request},info)=>{
 const session=await loginApi(request,'admin'), description='E2E Reject Reason '+info.project.name;
 const response=await postApi(request,'schools-verify/save_lookup_data',session.token,{entityName:'RejectReason',data:{description,code:'E2E'}});
 test.fail(true,'SV-002: generic create does not initialize the required deleted flag');
 expect(response.status()).toBe(200);
 expect(db('SELECT COUNT(*) FROM reject_reason WHERE description='+sql(description))).toBe('1');
});
