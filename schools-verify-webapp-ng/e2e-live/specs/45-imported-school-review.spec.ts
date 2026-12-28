import {test,expect,db,sql,loginApi,getApi,postApi} from '../fixtures/test';

test('editing an imported school creates its first review task, and legacy existing-ID edits also require reapproval',async({request},info)=>{
  const admin=await loginApi(request,'admin'),supervisor=await loginApi(request,'supervisor');
  const uuid='e2e-imported-editor-'+info.project.name;
  const id=Number(db('SELECT id FROM institution WHERE uuid='+sql(uuid)));
  expect(id).toBeGreaterThan(0);
  const api='/api/schools-verify/';
  const auth=(token:string)=>({headers:{Authorization:'Bearer '+token}});
  const raw=()=>getApi(request,'schools-verify/school_editor/'+id,admin.token);
  const publicSchool=async()=>((await (await request.get(api+'find_accredited_institutions')).json()) as any[]).find(row=>row.id===id);
  expect(db('SELECT COUNT(*) FROM task WHERE class_id='+id)).toBe('0');
  expect(db('SELECT approval_status FROM institution WHERE id='+id)).toBe('NULL');
  expect(await publicSchool()).toMatchObject({approvalStatus:'LEGACY_VERIFIED'});
  const initial=await raw();
  // Imported records may have no prior approval or supervisor; the update must
  // still create exactly one assigned review task and not change the identity.
  expect((await request.patch(api+'school_editor/'+id,{...auth(admin.token),data:{telNum:'0111234567'}})).status()).toBe(200);
  expect(db('SELECT approval_status FROM institution WHERE id='+id)).toBe('2');
  expect(db('SELECT supervisor_user_id FROM institution WHERE id='+id)).toBe(String(supervisor.id));
  expect(db('SELECT COUNT(*) FROM task WHERE class_id='+id+' AND completed=0')).toBe('1');
  const taskId=Number(db('SELECT id FROM task WHERE class_id='+id));
  expect(await publicSchool()).toBeUndefined();
  const review=await getApi(request,'schools-verify/find_institution_by_uuid/'+uuid,supervisor.token);
  expect(review.reviewVersion).toBeGreaterThan(0);
  const decision={userId:supervisor.id,institutionId:id,taskId,reviewVersion:review.reviewVersion};
  expect((await postApi(request,'schools-verify/approve_institution',supervisor.token,decision)).status()).toBe(200);
  expect(await publicSchool()).toMatchObject({telNum:'0111234567',approvalStatus:'APPROVED'});
  expect(await raw()).toEqual({...initial,telNum:'0111234567'});

  // An existing client passing the school's ID to register_school must not
  // bypass the newly implemented workflow or create a second school/task.
  const legacy={...await raw(),id,creatorUserID:admin.id,telNum:'0117654321',
    registrationDate:initial.registrationDate+'T00:00:00.000Z'};
  expect((await postApi(request,'schools-verify/register_school',admin.token,legacy)).status()).toBe(200);
  expect(db('SELECT COUNT(*) FROM institution WHERE uuid='+sql(uuid))).toBe('1');
  expect(db('SELECT COUNT(*) FROM task WHERE class_id='+id)).toBe('1');
  expect(db('SELECT completed+0 FROM task WHERE id='+taskId)).toBe('0');
  expect(db('SELECT approval_status FROM institution WHERE id='+id)).toBe('2');
  expect(await publicSchool()).toBeUndefined();
  const revised=await getApi(request,'schools-verify/find_institution_by_uuid/'+uuid,supervisor.token);
  expect((await postApi(request,'schools-verify/approve_institution',supervisor.token,{...decision,reviewVersion:revised.reviewVersion})).status()).toBe(200);
  expect(await publicSchool()).toMatchObject({telNum:'0117654321',approvalStatus:'APPROVED'});
  expect(db('SELECT creator_user FROM institution WHERE id='+id)).toBe('NULL');
  expect(db('SELECT completed+0 FROM task WHERE id='+taskId)).toBe('1');
});
