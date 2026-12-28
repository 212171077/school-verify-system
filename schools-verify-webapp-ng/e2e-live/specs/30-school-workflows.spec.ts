import { capturePage, captureSection } from '../../e2e/fixtures/page-screenshots';
import {test,expect,open,db,sql,loginApi,getApi,postApi,mailCount} from '../fixtures/test';
test('public school search reads real approved school',async({page})=>{
 await open(page,'');await page.getByPlaceholder('Search by Keyword').fill('E2e Seed School');
 const row=page.locator('.school-result-card').filter({hasText:/E2e Seed School/i});await expect(row).toBeVisible();await captureSection(page.locator('#searchSchool'), 'Public school search results');await row.getByRole('button').click();
 await expect(page.locator('.p-dialog:visible')).toContainText(/E2e Seed School/i);
 await capturePage(page, 'Public school details');
});
test('supervisor approves pending school and completes task',async({request},info)=>{
 const session=await loginApi(request,'supervisor'),uuid='e2e-pending-'+info.project.name;
 const id=Number(db('SELECT id FROM institution WHERE uuid='+sql(uuid)));
 const task=Number(db('SELECT id FROM task WHERE class_id='+id+' AND completed=0'));
 expect(task).toBeGreaterThan(0);
 const response=await postApi(request,'schools-verify/approve_institution',session.token,{institutionId:id,userId:session.id,taskId:task});
 expect(response.status()).toBe(200);
 expect(db('SELECT approval_status FROM institution WHERE id='+id)).toBe('0');
 expect(db('SELECT completed+0 FROM task WHERE id='+task)).toBe('1');
 await expect.poll(()=>mailCount('admin@example.invalid','School Approved','E2e Pending '+info.project.name),{timeout:30000}).toBeGreaterThan(0);
});
test('public reporting persists school and tracks reference (SV-004)',async({request,page},info)=>{
 const tag=info.project.name, name='E2E New Report '+tag;
 const res=await request.post('/api/schools-verify/report_bogus_institution',{data:{instName:name,instKnownAs:'Test',additionalInfo:'Synthetic report',userName:'Synthetic',userSurname:'Reporter',userEmail:'public-'+tag+'@example.invalid',userCellNumber:'0710000000',instAddressLine1:'10 Test Road',instAddressLine2:'Campus',instAddressLine3:'',instSuburb:'Test Suburb',instPostalCode:'1234',cityName:'Test TownCity'}});
 expect(res.status()).toBe(200);
 await expect.poll(()=>db('SELECT COUNT(*) FROM reported_institutions WHERE deleted=0 AND investigator_id IS NOT NULL AND ref_number IS NOT NULL AND institution_name='+sql(name)),{timeout:30000}).toBe('1');
 const ref=db('SELECT ref_number FROM reported_institutions WHERE institution_name='+sql(name));expect(ref).toBeTruthy();
 await expect.poll(()=>mailCount('public-'+tag+'@example.invalid','Investigation Notification - Reference Number: '+ref),{timeout:30000}).toBeGreaterThan(0);
 const admin=await loginApi(request,'admin');
 await expect.poll(async()=>{
  const reports=await getApi(request,'schools-verify/find_all_reported_institution',admin.token);
  return reports.some((report:any)=>report.refNumber===ref && report.institutionName===name);
 },{timeout:15000}).toBeTruthy();
 await open(page,'');await page.locator('#referenceNumber').fill(ref);await page.getByRole('button',{name:'Check Status'}).click();
 await expect(page.locator('.p-dialog:visible')).toContainText(name);
});
test('investigator retrieves assigned school reports and incidents',async({request},info)=>{
 const session=await loginApi(request,'investigator'),tag=info.project.name;
 const reports=await getApi(request,'schools-verify/find_open_reported_institution/'+session.id,session.token);
 expect(reports.some((r:any)=>r.refNumber==='E2E-'+tag)).toBeTruthy();
 const incidents=await getApi(request,'schools-verify/find_my_open_incidents/'+session.id,session.token);
 expect(incidents.some((r:any)=>r.refNumber==='INC-'+tag)).toBeTruthy();
});
for(const target of [
 {route:'all-schools',heading:'All Schools',row:'E2e Seed School'},
 {route:'my-profile',heading:'My Profile'},
 {route:'all-reported-schools',heading:'All Reported Schools',row:'E2e Report desktop'},
 {route:'all-reported-incidents',heading:'All Reported Incidents',row:'Synthetic incident desktop'},
 {route:'add-school',heading:'Add School'},
])test(target.heading+' loads real service data',async({page,signIn})=>{
 await signIn('admin');await open(page,'dashboard/pages/'+target.route);
 await expect(page.getByRole('heading',{name:target.heading,exact:true})).toBeVisible();
 if(target.row){await page.getByPlaceholder('Search Keyword').fill(target.row);await expect(page.locator('p-table tbody').getByText(target.row,{exact:false}).first()).toBeVisible();}
 await capturePage(page, target.heading);
 if(target.route==='all-schools'){
  await page.locator('p-table tbody tr').filter({hasText:/E2e Seed School/i}).first().getByRole('button',{name:'View school details',exact:true}).click();
  const details=page.getByRole('dialog',{name:'School Details',exact:true});
  await expect(details).toBeVisible();
  await capturePage(page,'School details');
  await details.getByRole('button',{name:'Ok',exact:true}).click();
 }
});
test('Registered Users loads real service data',async({page,request,signIn})=>{
 // The password-reset journey has already exercised the user list in a different
 // persistence context. Repeated reads must never reuse detached lazy roles.
 const admin=await loginApi(request,'admin');
 for(let i=0;i<2;i++){
  const users=await getApi(request,'user/find_all_user_details',admin.token);
  expect(users.find((user:any)=>user.email==='admin@example.invalid')?.roles)
   .toEqual(expect.arrayContaining([expect.objectContaining({name:'ROLE_ADMIN'})]));
 }
 await signIn('admin');
 const [userResponse,rolesResponse]=await Promise.all([
  page.waitForResponse(r=>r.url().endsWith('/api/user/find_all_user_details')),
  page.waitForResponse(r=>r.url().endsWith('/api/user/find_all_roles')),
  open(page,'dashboard/pages/user-management'),
 ]);
 expect(userResponse.status()).toBe(200);
 expect(rolesResponse.status()).toBe(200);
 await expect(page.getByRole('heading',{name:'Registered Users',exact:true})).toBeVisible();
 await page.getByPlaceholder('Search Keyword').fill('Admin');
 await expect(page.locator('p-table tbody').getByText('admin@example.invalid',{exact:true})).toBeVisible();
});
test('registration persists school instead of merely acknowledging async request (SV-003)',async({request},info)=>{
 const session=await loginApi(request,'admin'),name='E2E Registration '+info.project.name;
 const data={creatorUserID:session.id,officialInstitutionName:name,natEmis:'REG-'+info.project.name,dataYear:'2026',instStatus:'OPEN',
 sector:'Test Sector',typeDoE:'Test TypeDoE',phasePED:'Test PhasePED',specialisation:'Test Specialisation',registrationDate:'2026-01-01T12:00:00.000Z',
 paypointNo:'1',componentNo:'1',examNo:'1',ownerLand:'Test OwnerLand',ownerBuilding:'Test OwnerBuilding',exDept:'Test ExDept',examCentre:'Test ExamCentre',
 province:'Test Province',deptMunName:'Test DeptMunName',localMunName:'Test LocalMunName',ward:'Test Ward',subPlace:'Test SubPlace',region:'Test Region',district:'Test District',circuit:'Test Circuit',
 addressLine1:'Test Road',addressLine2:'Campus',addressLine3:'Test',addressLine4:'Test',postCode:'1234',addrInit:'Test AddrInit',addressee:'Test Addreessee',
 townshipVillage:'Test TownshipVillage',townCity:'Test TownCity',postAddress:'Test',section:'SECTION_21',noFeeSchool:'NO',sectionFunction:'Test',quantile:'1',nodalArea:'Test',allocation:'Test',
 telNum:'0110000000',learners:100,educators:10,demarcationFrom:'Test Province',demarcationTo:'Test Province',oldNatEmis:'',newNatEmis:'',urbanRuralEnum:'URBAN'};
 const previousMailCount=await mailCount('supervisor@example.invalid','Approve registered school');
 const response=await postApi(request,'schools-verify/register_school',session.token,data);
 expect(response.status()).toBe(200);
 await expect.poll(()=>db('SELECT COUNT(*) FROM institution WHERE deleted=0 AND official_institution_name='+sql(name)),{timeout:30000}).toBe('1');
 const id=Number(db('SELECT id FROM institution WHERE official_institution_name='+sql(name)));
 const supervisor=Number(db("SELECT id FROM users WHERE email='supervisor@example.invalid'"));
 expect(db('SELECT supervisor_user_id FROM institution WHERE id='+id)).toBe(String(supervisor));
 await expect.poll(()=>db('SELECT COUNT(*) FROM task WHERE class_id='+id+' AND user_id='+supervisor+' AND completed=0 AND deleted=0'),{timeout:30000}).toBe('1');
 await expect.poll(()=>mailCount('supervisor@example.invalid','Approve registered school'),{timeout:30000}).toBeGreaterThan(previousMailCount);
});
test('investigation feedback persists for both report types',async({request},info)=>{
 const session=await loginApi(request,'investigator'),tag=info.project.name;
 const reportId=Number(db('SELECT id FROM reported_institutions WHERE ref_number='+sql('E2E-'+tag)));
 const incidentId=Number(db('SELECT id FROM reported_incidents WHERE ref_number='+sql('INC-'+tag)));
 const schoolFeedback='E2E school feedback '+tag,incidentFeedback='E2E incident feedback '+tag;
 expect((await postApi(request,'schools-verify/save_investigation',session.token,{reportedInstitutionId:reportId,feedbackDetails:schoolFeedback,status:'UNDER_INVESTIGATION'})).status()).toBe(200);
 expect((await postApi(request,'schools-verify/save_incident_investigation',session.token,{incidentId,feedbackDetails:incidentFeedback,status:'UNDER_INVESTIGATION'})).status()).toBe(200);
 expect(db('SELECT COUNT(*) FROM investigation WHERE description='+sql(schoolFeedback))).toBe('1');
 expect(db('SELECT COUNT(*) FROM investigation WHERE description='+sql(incidentFeedback))).toBe('1');
});
test('public incident submission is persisted and assigned',async({request},info)=>{
 const description='E2E reported incident '+info.project.name;
 const response=await request.post('/api/schools-verify/report_incident',{data:{reporterName:'Synthetic',reporterSurname:'Tester',reporterEmail:'incident-new-'+info.project.name+'@example.invalid',reporterCellNumber:'0710000000',type:'Other',date:'2026-01-01',time:'10:00',location:'Test Campus',description,anonymous:false,image:''}});
 expect(response.status()).toBe(200);
 await expect.poll(()=>db('SELECT COUNT(*) FROM reported_incidents WHERE description='+sql(description)+' AND investigator_id IS NOT NULL')).toBe('1');
});

test('public status page reads existing reported school reference',async({page},info)=>{
 await open(page,'');await page.locator('#referenceNumber').fill('E2E-'+info.project.name);
 await page.getByRole('button',{name:'Check Status'}).click();
 await expect(page.locator('.p-dialog:visible')).toContainText('E2e Report '+info.project.name);
 await capturePage(page, 'Report tracking result');
});
