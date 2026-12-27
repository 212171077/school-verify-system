import {test,expect,db,sql,loginApi,getApi,postApi,mailCount} from '../fixtures/test';

const auth=(token:string)=>({headers:{Authorization:'Bearer '+token}});
const api='/api/schools-verify/';
function registration(creatorUserID:number,name:string,natEmis:string){
 return {creatorUserID,officialInstitutionName:name,natEmis,dataYear:'2026',instStatus:'OPEN',
  sector:'Test Sector',typeDoE:'Test TypeDoE',phasePED:'Test PhasePED',specialisation:'Test Specialisation',registrationDate:'2026-01-01T12:00:00.000Z',
  paypointNo:'1',componentNo:'1',examNo:'1',ownerLand:'Test OwnerLand',ownerBuilding:'Test OwnerBuilding',exDept:'Test ExDept',examCentre:'Test ExamCentre',
  province:'Test Province',deptMunName:'Test DeptMunName',localMunName:'Test LocalMunName',ward:'Test Ward',subPlace:'Test SubPlace',region:'Test Region',district:'Test District',circuit:'Test Circuit',
  addressLine1:'Test Road',addressLine2:'Campus',addressLine3:'Test',addressLine4:'Test',postCode:'1234',addrInit:'Test AddrInit',addressee:'Test Addreessee',
  townshipVillage:'Test TownshipVillage',townCity:'Test TownCity',postAddress:'Test',section:'SECTION_21',noFeeSchool:'NO',sectionFunction:'Test',quantile:'1',nodalArea:'Test',allocation:'Test',
  telNum:'0110000000',learners:100,educators:10,demarcationFrom:'Test Province',demarcationTo:'Test Province',oldNatEmis:'',newNatEmis:'',urbanRuralEnum:'URBAN'};
}
test('role permissions permit safe dropdowns and supervisor reject reasons without exposing configuration or writes',async({request})=>{
 const seededReason=Number(db("SELECT id FROM reject_reason WHERE description='Test RejectReason'"));
 for(const alias of ['worker','supervisor','investigator','admin']){
  const session=await loginApi(request,alias);
  for(const name of ['Title','Gender','Province','Sector']){
   const options=await getApi(request,'schools-verify/get_drop_down_options?description='+name,session.token);
   expect(options.some((option:any)=>option.option==='Test '+name)).toBeTruthy();
  }
  const dashboard=await getApi(request,'schools-verify/get_dashboard_statistics',session.token);
  expect(dashboard.success).toBe(true);
  const reasons=await request.get(api+'get_lookup_data/RejectReason',auth(session.token));
  if(alias==='admin'||alias==='supervisor'){
   expect(reasons.status()).toBe(200);
   expect((await reasons.json()).some((r:any)=>r.id===seededReason)).toBeTruthy();
  }else expect(reasons.status()).toBe(403);
  if(alias!=='admin'){
   expect((await request.get(api+'get_drop_down_options?description=AppConfig',auth(session.token))).status()).toBe(403);
   expect((await request.get(api+'get_lookup_data/Province',auth(session.token))).status()).toBe(403);
   expect((await postApi(request,'schools-verify/save_lookup_data',session.token,{entityName:'RejectReason',data:{description:'Denied lookup',code:'DENY'}})).status()).toBe(403);
   expect((await request.delete(api+'delete_lookup_data/RejectReason/'+seededReason,auth(session.token))).status()).toBe(403);
  }
 }
 expect(db("SELECT COUNT(*) FROM reject_reason WHERE description='Denied lookup'")).toBe('0');
 expect(db('SELECT COUNT(*) FROM reject_reason WHERE id='+seededReason)).toBe('1');
 expect([401,403]).toContain((await request.get(api+'get_drop_down_options?description=Title')).status());
 // Even administrators can only address known lookup types, with valid required values.
 const admin=await loginApi(request,'admin');
 const countBefore=db('SELECT COUNT(*) FROM reject_reason');
 expect((await request.get(api+'get_lookup_data/UnknownLookup',auth(admin.token))).status()).toBe(400);
 expect((await request.get(api+'get_drop_down_options?description=UnknownLookup',auth(admin.token))).status()).toBe(400);
 expect((await postApi(request,'schools-verify/save_lookup_data',admin.token,{entityName:'UnknownLookup',data:{description:'Unknown',code:'E2E'}})).status()).toBe(400);
 expect((await postApi(request,'schools-verify/save_lookup_data',admin.token,{entityName:'RejectReason',data:{description:' ',code:'E2E'}})).status()).toBe(400);
 expect((await postApi(request,'schools-verify/save_lookup_data',admin.token,{entityName:'RejectReason',data:{description:'Blank code',code:' '}})).status()).toBe(400);
 expect((await request.delete(api+'delete_lookup_data/UnknownLookup/1',auth(admin.token))).status()).toBe(400);
 expect((await request.delete(api+'delete_lookup_data/RejectReason/99999999',auth(admin.token))).status()).toBe(404);
 expect(db('SELECT COUNT(*) FROM reject_reason')).toBe(countBefore);
});
test('registration binds creator and validates duplicate, malformed and unknown school requests',async({request},info)=>{
 const worker=await loginApi(request,'worker'),admin=await loginApi(request,'admin');
 const tag=info.project.name, data=registration(worker.id,'Denied Registration '+tag,'DENIED-'+tag);
 expect((await postApi(request,'schools-verify/register_school',worker.token,{...data,creatorUserID:admin.id})).status()).toBe(403);
 const existing=Number(db("SELECT id FROM institution WHERE uuid='e2e-seed-school'"));
 expect((await postApi(request,'schools-verify/register_school',worker.token,{...data,id:existing})).status()).toBe(403);
 expect((await postApi(request,'schools-verify/register_school',worker.token,{...data,natEmis:'e2e-seed-school'})).status()).toBe(409);
 expect((await postApi(request,'schools-verify/register_school',worker.token,{...data,officialInstitutionName:''})).status()).toBe(400);
 expect((await postApi(request,'schools-verify/register_school',worker.token,{...data,id:99999999})).status()).toBe(404);
 expect((await request.get(api+'find_institution_by_uuid/does-not-exist',auth(admin.token))).status()).toBe(404);
 expect(db('SELECT COUNT(*) FROM institution WHERE nat_emis='+sql(data.natEmis))).toBe('0');
 expect(db("SELECT COUNT(*) FROM institution WHERE uuid='e2e-seed-school' AND nat_emis='e2e-seed-school'")).toBe('1');
});
test('supervisor rejects assigned school only after validating actor, task and reasons',async({request},info)=>{
 const worker=await loginApi(request,'worker'),supervisor=await loginApi(request,'supervisor'),admin=await loginApi(request,'admin');
 const tag=info.project.name,name='E2E Rejection Boundary '+tag,natEmis='REJECT-'+tag;
 expect((await postApi(request,'schools-verify/register_school',worker.token,registration(worker.id,name,natEmis))).status()).toBe(200);
 await expect.poll(()=>db('SELECT COUNT(*) FROM institution WHERE nat_emis='+sql(natEmis)),{timeout:30000}).toBe('1');
 const id=Number(db('SELECT id FROM institution WHERE nat_emis='+sql(natEmis)));
 await expect.poll(()=>db('SELECT COUNT(*) FROM task WHERE class_id='+id+' AND completed=0'),{timeout:30000}).toBe('1');
 const taskId=Number(db('SELECT id FROM task WHERE class_id='+id));
 const reasonId=Number(db("SELECT id FROM reject_reason WHERE description='Test RejectReason'"));
 const data={userId:supervisor.id,institutionId:id,taskId,rejectReasonIdList:[reasonId]};
 const tasks=await getApi(request,'schools-verify/find_tasks_by_user_id/'+supervisor.id,supervisor.token);
 expect(tasks.some((task:any)=>task.url.endsWith('task-id='+taskId))).toBeTruthy();
 expect((await request.get(api+'find_tasks_by_user_id/'+supervisor.id,auth(worker.token))).status()).toBe(403);
 expect((await request.get(api+'find_pending_institution/'+worker.id,auth(supervisor.token))).status()).toBe(403);
 const pending=await getApi(request,'schools-verify/find_pending_institution/'+worker.id,worker.token);
 expect(pending.some((school:any)=>school.id===id)).toBeTruthy();
 const publicBefore=await (await request.get(api+'find_accredited_institutions')).json();
 expect(publicBefore.some((school:any)=>school.id===id)).toBe(false);
 expect((await getApi(request,'schools-verify/find_all_institutions',admin.token)).some((school:any)=>school.id===id)).toBe(true);
 expect((await postApi(request,'schools-verify/reject_institution',worker.token,{...data,userId:worker.id})).status()).toBe(403);
 expect((await postApi(request,'schools-verify/reject_institution',supervisor.token,{...data,userId:admin.id})).status()).toBe(403);
 const wrongTask=Number(db('SELECT MIN(id) FROM task WHERE id<>'+taskId));
 expect(wrongTask).toBeGreaterThan(0);
 expect((await postApi(request,'schools-verify/approve_institution',supervisor.token,{...data,taskId:wrongTask})).status()).toBe(400);
 expect((await postApi(request,'schools-verify/reject_institution',supervisor.token,{...data,rejectReasonIdList:[]})).status()).toBe(400);
 expect((await postApi(request,'schools-verify/reject_institution',supervisor.token,{...data,rejectReasonIdList:[reasonId,99999999]})).status()).toBe(400);
 expect(db('SELECT approval_status FROM institution WHERE id='+id)).toBe('5');
 expect(db('SELECT completed+0 FROM task WHERE id='+taskId)).toBe('0');
 expect(db('SELECT COUNT(*) FROM institution_reject_reason WHERE institution_id='+id)).toBe('0');
 expect((await postApi(request,'schools-verify/reject_institution',supervisor.token,data)).status()).toBe(200);
 expect(db('SELECT approval_status FROM institution WHERE id='+id)).toBe('1');
 expect(db('SELECT completed+0 FROM task WHERE id='+taskId)).toBe('1');
 expect(db('SELECT COUNT(*) FROM institution_reject_reason WHERE institution_id='+id+' AND reject_reason_id='+reasonId)).toBe('1');
 await expect.poll(()=>mailCount('worker@example.invalid','School Rejected',name),{timeout:30000}).toBeGreaterThan(0);
 const publicAfter=await (await request.get(api+'find_accredited_institutions')).json();
 expect(publicAfter.some((school:any)=>school.id===id)).toBe(false);
 expect((await postApi(request,'schools-verify/approve_institution',supervisor.token,data)).status()).toBe(400);
 expect(db('SELECT approval_status FROM institution WHERE id='+id)).toBe('1');
 // Deletion remains administrative only, preserves the historical row, and removes it from lists.
 expect((await request.delete(api+'delete_institution_by_id/'+id,auth(worker.token))).status()).toBe(403);
 expect(db('SELECT deleted+0 FROM institution WHERE id='+id)).toBe('0');
 expect((await request.delete(api+'delete_institution_by_id/'+id,auth(admin.token))).status()).toBe(200);
 expect(db('SELECT deleted+0 FROM institution WHERE id='+id)).toBe('1');
 expect((await getApi(request,'schools-verify/find_all_institutions',admin.token)).some((school:any)=>school.id===id)).toBe(false);
 expect((await (await request.get(api+'find_accredited_institutions')).json()).some((school:any)=>school.id===id)).toBe(false);
});
test('investigator assigned-list and feedback endpoints enforce ownership and preserve denied records',async({request},info)=>{
 const inv=await loginApi(request,'investigator'),worker=await loginApi(request,'worker'),tag=info.project.name;
 const foreignReportId=Number(db('SELECT id FROM reported_institutions WHERE ref_number='+sql('FOREIGN-'+tag)));
 const foreignIncidentId=Number(db('SELECT id FROM reported_incidents WHERE ref_number='+sql('FOREIGN-INC-'+tag)));
 expect(foreignReportId).toBeGreaterThan(0);expect(foreignIncidentId).toBeGreaterThan(0);
 for(const route of ['find_open_reported_institution/','find_my_open_incidents/']){
  expect((await request.get(api+route+worker.id,auth(inv.token))).status()).toBe(403);
  expect((await request.get(api+route+inv.id,auth(worker.token))).status()).toBe(403);
  expect((await request.get(api+route+inv.id,auth(inv.token))).status()).toBe(200);
 }
 const desc='Denied feedback '+tag;
 expect((await postApi(request,'schools-verify/save_investigation',inv.token,{reportedInstitutionId:foreignReportId,feedbackDetails:desc,status:'CLOSED'})).status()).toBe(403);
 expect((await postApi(request,'schools-verify/save_incident_investigation',inv.token,{incidentId:foreignIncidentId,feedbackDetails:desc,status:'CLOSED'})).status()).toBe(403);
 expect(db('SELECT status FROM reported_institutions WHERE id='+foreignReportId)).toBe('0');
 expect(db('SELECT status FROM reported_incidents WHERE id='+foreignIncidentId)).toBe('0');
 expect(db('SELECT COUNT(*) FROM investigation WHERE description='+sql(desc))).toBe('0');
});
