import {test,expect,db,sql,loginApi,getApi,postApi,open,confirm,mailCount} from '../fixtures/test';
import {capturePage} from '../../e2e/fixtures/page-screenshots';
import {expectLatestToast} from '../../e2e/fixtures/latest-toast';

for(const decision of ['approve','reject'] as const) test('school update requires independent supervisor '+decision+' before public visibility, and deletion is confirmed',async({page,request,signIn},info)=>{
  test.setTimeout(150_000);
  const admin=await loginApi(request,'admin'),worker=await loginApi(request,'worker');
  const supervisor=await loginApi(request,'supervisor'),investigator=await loginApi(request,'investigator');
  const natEmis='EDIT-UI-'+decision+'-'+info.project.name;
  const name='E2e Editor '+(decision==='approve'?'Approve ':'Reject ')+(info.project.name==='desktop'?'Desktop':'Mobile');
  const data={creatorUserID:worker.id,officialInstitutionName:name,natEmis,dataYear:'2026',instStatus:'OPEN',
    sector:'Test Sector',typeDoE:'Test TypeDoE',phasePED:'Test PhasePED',specialisation:'Test Specialisation',
    registrationDate:'2026-01-01T12:00:00.000Z',paypointNo:'1',componentNo:'1',examNo:'1',
    ownerLand:'Test OwnerLand',ownerBuilding:'Test OwnerBuilding',exDept:'Test ExDept',examCentre:'Test ExamCentre',
    province:'Test Province',deptMunName:'Test DeptMunName',localMunName:'Test LocalMunName',ward:'Test Ward',subPlace:'Test SubPlace',region:'Test Region',district:'Test District',circuit:'Test Circuit',
    addressLine1:'10 Test Road',addressLine2:'Campus',addressLine4:'Test District',postCode:'1234',addrInit:'Test AddrInit',addressee:'Test Addreessee',townshipVillage:'Test TownshipVillage',townCity:'Test TownCity',postAddress:'Box 10',
    section:'SECTION_21',noFeeSchool:'NO',sectionFunction:'Test',quantile:'1',nodalArea:'Test',allocation:'Test',
    telNum:'0110000000',learners:100,educators:10,urbanRuralEnum:'URBAN'};
  expect((await postApi(request,'schools-verify/register_school',worker.token,data)).status()).toBe(200);
  await expect.poll(()=>db('SELECT COUNT(*) FROM institution WHERE nat_emis='+sql(natEmis)),{timeout:30000}).toBe('1');
  const id=Number(db('SELECT id FROM institution WHERE nat_emis='+sql(natEmis)));
  await expect.poll(()=>db('SELECT COUNT(*) FROM task WHERE class_id='+id+' AND completed=0'),{timeout:30000}).toBe('1');
  const taskId=Number(db('SELECT id FROM task WHERE class_id='+id));
  expect((await postApi(request,'schools-verify/approve_institution',admin.token,{userId:admin.id,institutionId:id,taskId})).status()).toBe(200);
  const path='/api/schools-verify/school_editor/'+id;
  const auth=(token:string)=>({headers:{Authorization:'Bearer '+token}});
  const snapshot=()=>db('SELECT uuid, creator_user, supervisor_user_id, create_date, deleted+0 FROM institution WHERE id='+id);
  const originalIdentity=snapshot();
  expect(db('SELECT approval_status FROM institution WHERE id='+id)).toBe('0');
  for(const role of [worker,supervisor,investigator]){
    expect((await request.get(path,auth(role.token))).status()).toBe(403);
    expect((await request.patch(path,{...auth(role.token),data:{officialInstitutionName:'Denied'}})).status()).toBe(403);
  }
  expect([401,403]).toContain((await request.get(path)).status());
  expect((await request.patch(path,{...auth(admin.token),data:{approvalStatus:'APPROVED'}})).status()).toBe(400);
  expect((await request.patch(path,{...auth(admin.token),data:{officialInstitutionName:'Invalid edit',learners:-1}})).status()).toBe(400);
  expect((await request.patch(path,{...auth(admin.token),data:{province:'Unknown lookup'}})).status()).toBe(400);
  expect((await request.get('/api/schools-verify/school_editor/99999999',auth(admin.token))).status()).toBe(404);
  expect(db('SELECT official_institution_name FROM institution WHERE id='+id)).toBe(name);
  const before=(await (await request.get(path,auth(admin.token))).json());
  expect(before).toMatchObject({officialInstitutionName:name,instStatus:'OPEN',section:'SECTION_21',addressLine1:'10 Test Road',learners:100,educators:10});
  expect(snapshot()).toBe(originalIdentity);

  await signIn('supervisor');
  await open(page,'dashboard/pages/all-schools');
  await page.getByPlaceholder('Search Keyword').fill(name);
  let row=page.locator('p-table tbody tr').filter({hasText:name});
  await expect(row.getByRole('button')).toHaveCount(1);
  await row.getByRole('button',{name:'View school details'}).click();
  await page.getByRole('dialog',{name:'School Details'}).getByRole('button',{name:'Ok',exact:true}).click();
  await page.locator('.logout-btn').click();
  await signIn('admin');
  await open(page,'dashboard/pages/all-schools');
  await page.getByPlaceholder('Search Keyword').fill(name);
  row=page.locator('p-table tbody tr').filter({hasText:name});
  await expect(row.getByRole('button')).toHaveCount(3);
  await row.getByRole('button',{name:'Edit school',exact:true}).click();
  const editor=page.getByRole('dialog',{name:'Edit school',exact:true});
  const schoolName=editor.getByLabel('Official school name');
  await expect(schoolName).toHaveValue(name);
  await schoolName.fill('Cancelled');
  await editor.getByRole('button',{name:'Cancel',exact:true}).click();
  await expect(editor).toHaveCount(0);
  expect(db('SELECT official_institution_name FROM institution WHERE id='+id)).toBe(name);

  await row.getByRole('button',{name:'Edit school',exact:true}).click();
  await expect(schoolName).toHaveValue(name);
  await capturePage(page,'School edit — existing approved school');
  const edited=name+' Revised';
  await schoolName.fill(edited);
  await editor.getByLabel('NAT EMIS').fill('e2e-seed-school');
  const conflict=page.waitForResponse(r=>r.url().endsWith(path)&&r.request().method()==='PATCH');
  await editor.getByRole('button',{name:'Submit for approval'}).click();
  expect((await conflict).status()).toBe(409);
  await expect(editor.getByRole('alert')).toBeVisible();
  await expect(schoolName).toHaveValue(edited);
  await editor.getByLabel('NAT EMIS').fill(natEmis);
  await editor.getByLabel('Telephone number').fill('0111234567');
  const status=editor.locator('p-select').filter({has:page.locator('#edit-school-instStatus')});
  await status.click();
  await page.getByRole('option',{name:'Closed',exact:true}).click();
  await editor.getByRole('button',{name:'Address',exact:true}).click();
  await editor.getByLabel('Address line 1',{exact:true}).fill('11 New Road');
  await editor.getByRole('button',{name:'Administration',exact:true}).click();
  await editor.getByLabel('Number of learners').fill('120');
  const saved=page.waitForResponse(r=>r.url().endsWith(path)&&r.request().method()==='PATCH');
  await editor.getByRole('button',{name:'Submit for approval'}).click();
  expect((await saved).status()).toBe(200);
  await expect(editor).toHaveCount(0);
  await expectLatestToast(page,/School update submitted for approval/);
  const after=await (await request.get(path,auth(admin.token))).json();
  expect(after).toEqual({...before,officialInstitutionName:edited,instStatus:'CLOSED',telNum:'0111234567',addressLine1:'11 New Road',learners:120});
  expect(snapshot()).toBe(originalIdentity);
  expect(db('SELECT approval_status FROM institution WHERE id='+id)).toBe('2');
  expect(db('SELECT completed+0 FROM task WHERE id='+taskId)).toBe('0');
  expect(db('SELECT description FROM task WHERE id='+taskId)).toBe('Approve updated school');
  expect(db('SELECT user_id FROM task WHERE id='+taskId)).toBe(String(supervisor.id));
  expect(db('SELECT COUNT(*) FROM task WHERE class_id='+id)).toBe('1');
  expect((await request.patch(path,{...auth(admin.token),data:{telNum:'123'}})).status()).toBe(409);
  expect((await postApi(request,'schools-verify/approve_institution',admin.token,{userId:admin.id,institutionId:id,taskId})).status()).toBe(403);
  expect((await postApi(request,'schools-verify/approve_institution',supervisor.token,{userId:supervisor.id,institutionId:id,taskId,reviewVersion:1})).status()).toBe(409);
  expect(db('SELECT last_update_user FROM institution WHERE id='+id)).toBe(String(admin.id));
  const publicResult=await (await request.get('/api/schools-verify/find_accredited_institutions')).json();
  expect(publicResult.some((school:any)=>school.id===id)).toBe(false);
  const editedRow=page.locator('p-table tbody tr').filter({hasText:edited});
  await expect(editedRow.getByText('0111234567')).toBeVisible();
  await expect(editedRow.getByText('Pending approval')).toBeVisible();
  await expect(editedRow.getByRole('button',{name:'Edit school'})).toBeDisabled();
  await capturePage(page,'School update — pending approval');
  const tasks=await getApi(request,'schools-verify/find_tasks_by_user_id/'+supervisor.id,supervisor.token);
  const task=tasks.find((t:any)=>t.id===taskId);
  expect(task?.description).toBe('Approve updated school');
  await expect.poll(()=>mailCount('supervisor@example.invalid','Approve updated school'),{timeout:30000}).toBeGreaterThan(0);
  await page.locator('.logout-btn').click();
  await signIn('supervisor');
  await page.getByRole('button',{name:'Tasks',exact:true}).click();
  await page.locator('a[href="'+task.url+'"]').click();
  await expect(page.getByRole('heading',{name:'School Approval',exact:true})).toBeVisible();
  await expect(page.getByText(edited,{exact:true})).toBeVisible();
  await capturePage(page,'Supervisor review — school update');
  if(decision==='approve'){
    await page.getByRole('button',{name:'Approve School',exact:true}).click();
    await confirm(page);
  } else {
    await page.getByRole('button',{name:'Reject School',exact:true}).click();
    const reasons=page.getByRole('dialog',{name:'Reject Reason'});
    await reasons.getByRole('option',{name:'Test RejectReason',exact:true}).click();
    await reasons.getByRole('button',{name:'Submit',exact:true}).click();
  }
  await expect(page).toHaveURL(/#\/dashboard$/);
  expect(db('SELECT approval_status FROM institution WHERE id='+id)).toBe(decision==='approve'?'0':'1');
  expect(db('SELECT completed+0 FROM task WHERE id='+taskId)).toBe('1');
  expect(db('SELECT COUNT(*) FROM task WHERE class_id='+id)).toBe('1');
  const reviewed=await (await request.get('/api/schools-verify/find_accredited_institutions')).json();
  if(decision==='approve') {
    expect(reviewed.find((school:any)=>school.id===id)).toMatchObject({name:edited,instStatus:'Closed',telNum:'0111234567',learners:'120'});
  } else {
    expect(reviewed.some((school:any)=>school.id===id)).toBe(false);
    expect(db('SELECT COUNT(*) FROM institution_reject_reason WHERE institution_id='+id)).toBe('1');
  }
  await page.locator('.logout-btn').click();
  await signIn('admin');
  await open(page,'dashboard/pages/all-schools');
  await page.getByPlaceholder('Search Keyword').fill(edited);
  await expect(editedRow.getByText(decision==='approve'?'Approved':'Rejected',{exact:true})).toBeVisible();
  await editedRow.getByRole('button',{name:'Delete school'}).click();
  await page.getByRole('alertdialog').getByRole('button',{name:'No',exact:true}).click();
  expect(db('SELECT deleted+0 FROM institution WHERE id='+id)).toBe('0');
  await editedRow.getByRole('button',{name:'Delete school'}).click();
  await capturePage(page,'School deletion confirmation');
  await page.getByRole('alertdialog').getByRole('button',{name:'Yes',exact:true}).click();
  await expectLatestToast(page,/school has been deleted/);
  await expect(editedRow).toHaveCount(0);
  expect(db('SELECT deleted+0 FROM institution WHERE id='+id)).toBe('1');
  expect((await request.get(path,auth(admin.token))).status()).toBe(404);
  expect((await request.patch(path,{...auth(admin.token),data:{telNum:'1'}})).status()).toBe(404);
  expect((await getApi(request,'schools-verify/find_all_institutions',admin.token)).some((s:any)=>s.id===id)).toBe(false);
});
