import { test as base, expect, Page } from '@playwright/test';
import { lookups } from './lookups';
export const password='E2ePassword123@';
export const email=(alias:string)=>alias+'@example.invalid';
export const school={id:1,uuid:'e2e-seed-school',name:'E2e Seed School',officialInstitutionName:'E2e Seed School',natEmis:'123456789',dataYear:'2026',instStatus:'Open',province:'Test Province',phasePED:'Primary',address:'10 Test Road',telNum:'0110000000',sector:'Public',learners:'100',educators:'10',learnersAndEducators:'100 Learners and 10 Educators',statusDescription:'Open',approvalStatus:'APPROVED',image:'assets/images/institution.png'};
export const reported={id:1,success:true,institutionName:'E2e Report desktop',knownAs:'Test School',refNumber:'E2E-desktop',status:'Submitted',additionalInfo:'Synthetic report',investigatorFeedback:'',createDate:'2026-01-01',reporterName:'Synthetic',reporterSurname:'Reporter'};
const incident={id:1,refNumber:'INC-desktop',type:'Synthetic incident desktop',status:'Submitted',location:'Test Campus',description:'Synthetic incident',createDate:'2026-01-01',date:'2026-01-01',time:'10:00'};
const roleCodes=['ROLE_ADMIN','ROLE_SPVS','ROLE_INV','ROLE_USER','ROLE_PARENT','ROLE_GUARDIAN','ROLE_STUDENT'];
const allRoles=roleCodes.map((name,i)=>({id:i+1,name,description:name}));
const rolesFor=(names:string[])=>allRoles.filter(role=>names.includes(role.name));
function mockUser(id:number,alias:string,surname:string,extra:string|null=null,changePassword=false,rsaId?:string){
 return {id,name:'E2E',surname,email:email(alias),username:email(alias),rsaId:rsaId||'90010100000'+id+'0',dob:'1990-01-01',
  title:'Test Title',gender:'Test Gender',cellNumber:'0710000000',enabled:true,status:'Active',
  roles:rolesFor(['ROLE_USER',...(extra?[extra]:[])]),mainRole:extra||'ROLE_USER',residentialAddress:null,postalAddress:null,changePassword,image:null,password};
}
function accountResponse(user:ReturnType<typeof mockUser>){
 const {password:_,...dto}=user;
 return dto;
}
function menuOptions(roles:string[]){
 const item=(label:string,route:string)=>({label,icon:'pi pi-fw pi-home',routerLink:[route],items:null});
 const page=(label:string,route:string)=>item(label,'/dashboard/pages/'+route);
 const quick=[item('Dashboard','/dashboard'),page('My Profile','my-profile'),page('Add School','add-school')];
 if(roles.includes('ROLE_INV'))quick.push(page('My Reported Schools','my-reported-schools'),page('My Reported Incidents','my-incidents'));
 const config:any[]=[];
 if(roles.includes('ROLE_ADMIN'))config.push({label:'Lookups',icon:'pi pi-fw pi-list',items:lookups.map(spec=>page(spec.heading,'lookups/'+spec.route))},page('User Management','user-management'));
 if(roles.some(r=>['ROLE_ADMIN','ROLE_SPVS','ROLE_INV'].includes(r)))config.push(page('All Schools','all-schools'),page('All Reported Schools','all-reported-schools'));
 if(roles.some(r=>['ROLE_ADMIN','ROLE_INV'].includes(r)))config.push(page('All Reported Incidents','all-reported-incidents'));
 return {lookupMenus:[],userMenus:[{label:'Quick options',icon:'pi pi-fw pi-home',items:quick},{label:'Configurations',icon:'pi pi-fw pi-cog',items:config}]};
}
const charts={labels:[],datasets:[]};
export async function open(page:Page,route:string){await page.goto('/#/'+route,{waitUntil:'domcontentloaded'});}
export async function login(page:Page,alias='admin',pass=password){
 await open(page,'login');await page.locator('#username').fill(email(alias));await page.locator('#password').fill(pass);await page.locator('#password').press('Tab');await page.getByRole('button',{name:'Log In',exact:true}).press('Enter');
}
export const test=base.extend<{signIn:(alias?:string)=>Promise<void>,calls:{path:string,method:string,data:any}[]}>({
 calls:async({},use)=>{await use([]);},
 page:async({page,context,calls},use,info)=>{
  let id=20;
  let schoolDeleted = false;
  const schoolRecord = {...school};
  const schoolEditor: Record<string, string | number | null> = {
   officialInstitutionName: school.name, natEmis: school.natEmis, dataYear:'2026',
   instStatus:'OPEN', province:'Test Province', sector:'Test Sector', phasePED:'Test PhasePED',
   registrationDate:'2026-01-01', telNum:school.telNum, townCity:'Test TownCity',
   addressLine1:'10 Test Road', addressLine2:'Campus', postCode:'1234', learners:100, educators:10,
   section:'SECTION_21', noFeeSchool:'NO', urbanRuralEnum:'URBAN'
  };
  const users=[
   mockUser(1,'admin','Admin','ROLE_ADMIN'),mockUser(2,'supervisor','Supervisor','ROLE_SPVS'),
   mockUser(3,'investigator','Investigator','ROLE_INV'),mockUser(4,'worker','Worker'),
   mockUser(5,'reset','Reset',null,false,'9001010000050'),mockUser(6,'reset-mobile','ResetMobile'),
   mockUser(7,'first-desktop','FirstDesktop',null,true),mockUser(8,'first-mobile','FirstMobile',null,true),
   mockUser(9,'profile-desktop','ProfileDesktop'),mockUser(10,'profile-mobile','ProfileMobile')
  ];
  const look=new Map(lookups.map(x=>[x.entity,[{id:1,code:'E2E',description:'Test '+x.entity,createDate:'2026-01-01'}]]));
  const unknown:string[]=[];const errors:string[]=[];
  page.on('pageerror',e=>errors.push(e.message));
  await context.route('**/*',async route=>{
   const req=route.request(),url=new URL(req.url()),origin=new URL(info.project.use.baseURL!).origin;
   if(url.origin!==origin){if(['data:','blob:'].includes(url.protocol))return route.continue();return route.abort('blockedbyclient');}
   if(!url.pathname.startsWith('/api/'))return route.continue();
   const path=url.pathname.replace(/\/$/,'');const key=path.split('/').pop()!;let data:any=null;
   if(req.postData())try{data=req.postDataJSON();}catch{}
   const diagnosticData=data&&typeof data==='object'?Object.fromEntries(Object.entries(data).map(([key,value])=>[key,/password|token|image/i.test(key)?'[redacted]':value])):data;
   calls.push({path,method:req.method(),data:diagnosticData});
   const respond=(json:any,status=200)=>route.fulfill({status,contentType:'application/json',body:JSON.stringify(json)});
   if(path.includes('/auth/login')){
    const user=users.find(u=>u.username===data?.username && u.password===data?.password && u.enabled);
    if(!user)return respond({message:'Invalid login'},401);
    const roles=user.roles.map(r=>r.name);
    return respond({id:user.id,username:user.username,email:user.email,token:'synthetic-test-token-'+user.id,roles,changePassword:user.changePassword,menuOptions:menuOptions(roles)});
   }
   if(path.includes('/auth/forgot_password')){
    const user=users.find(u=>u.email===data?.email && u.rsaId===data?.idNumber);
    if(!user)return respond({message:'User not found'},400);
    user.changePassword=true;
    return respond({success:true});
   }
   const publicRoutes=['find_accredited_institutions','find_reported_institution','get_welcome_data','save_statistic','contact_us','report_bogus_institution','report_incident'];
   const publicRoute=publicRoutes.includes(key)||path.includes('/find_reported_institution/');
   const actor=users.find(u=>req.headers().authorization==='Bearer synthetic-test-token-'+u.id && u.enabled);
   const is=(...roles:string[])=>!!actor?.roles.some(role=>roles.includes(role.name));
   if(!publicRoute&&!actor)return respond({message:'Authentication required'},401);
   const denied=()=>respond({message:'Access denied'},403);
   if(['find_all_user_details','find_all_roles','register_user','save_lookup_data'].includes(key)||
     path.includes('/delete_user_by_id/')||path.includes('/delete_lookup_data/')){
    if(!is('ROLE_ADMIN'))return denied();
   }
   if(path.includes('/get_lookup_data/')&&!is('ROLE_ADMIN')&&!(key==='RejectReason'&&is('ROLE_SPVS')))return denied();
   if(['approve_institution','reject_institution'].includes(key)&&!is('ROLE_ADMIN','ROLE_SPVS'))return denied();
   if(['save_investigation','save_incident_investigation'].includes(key)&&!is('ROLE_INV'))return denied();
   if(path.includes('/find_institution_by_uuid/')||path.includes('/find_pending_institution/')||['find_all_reported_institution','find_all_institutions'].includes(key)){
    if(!is('ROLE_ADMIN','ROLE_SPVS','ROLE_INV'))return denied();
   }
   if(key==='find_all_incidents'&&!is('ROLE_ADMIN','ROLE_INV'))return denied();
   if((path.includes('/find_open_reported_institution/')||path.includes('/find_my_open_incidents/'))&&!is('ROLE_ADMIN','ROLE_INV'))return denied();
   if(path.includes('/find_open_reported_institution/')||path.includes('/find_my_open_incidents/')||path.includes('/find_tasks_by_user_id/')){
    if(!is('ROLE_ADMIN')&&Number(key)!==actor?.id)return denied();
   }
   if(path.endsWith('/change_password')||path.endsWith('/update_password')){
    if(Number(data?.userId)!==actor?.id)return denied();
    if(key==='change_password'&&!actor.changePassword)return denied();
    if(key==='update_password'&&actor.password!==data.oldPassword)return respond({message:'Invalid old password'},400);
    if(data.newPassword!==data.confirmPassword)return respond({message:'Passwords do not match'},400);
    actor.password=data.newPassword;actor.changePassword=false;return respond({success:true});
   }
   if(path.includes('/find_user_details_by_id/')){
    if(Number(key)!==actor?.id&&!is('ROLE_ADMIN'))return denied();
    const user=users.find(u=>u.id===Number(key)&&u.enabled);
    return user?respond(accountResponse(user)):respond({message:'User not found'},404);
   }
   if(key==='find_all_user_details')return respond(users.filter(u=>u.enabled).map(accountResponse));
   if(key==='find_all_roles')return respond(allRoles);
   if(key==='register_user'||key==='update_user_details'){
    let user=users.find(u=>u.id===Number(data?.id)&&u.enabled);
    if(key==='update_user_details'&&Number(data?.id)!==actor?.id&&!is('ROLE_ADMIN'))return denied();
    if(key==='update_user_details'&&!user)return respond({message:'User not found'},404);
    if(users.some(u=>u.email===data.email && u.enabled && u.id!==user?.id))return respond({message:'This email address is already registered'},400);
    if(!user){user=mockUser(++id,data.email.split('@')[0],data.surname,null,true);users.push(user);}
    Object.assign(user,{name:data.name,surname:data.surname,email:data.email,username:data.email,rsaId:data.idNumber,cellNumber:data.cellNumber,title:data.title?.option,gender:data.gender?.option});
    if(key==='register_user'){
      user.roles=rolesFor(['ROLE_USER',...(data.roles||[])]);
      user.mainRole=user.roles.find(r=>r.name!=='ROLE_USER')?.name||'ROLE_USER';
    }
    return respond({success:true});
   }
   if(path.includes('/delete_user_by_id/')){
    const user=users.find(u=>u.id===Number(key));
    if(!user)return respond({message:'User not found'},404);
    user.enabled=false;
    return respond({success:true});
   }
   if(key==='update_profile_image'){
    if(Number(data.userId)!==actor?.id)return denied();
    actor.image=data.image;return respond({success:true});
   }
   if(key==='get_dashboard_statistics')return respond({success:true,totalSchools:1,totalLearners:100,totalEducators:10,totalOpenSchools:1,totalReportedIncidents:1,totalReportedSchools:1,totalOpenTasks:0,incidentsChartData:charts,schoolsChartData:charts,tasksChartData:charts});
   if(path.includes('/find_tasks_by_user_id/'))return respond([]);
   if(path.includes('/school_editor/')){
    if(!is('ROLE_ADMIN'))return denied();
    if(schoolDeleted||Number(key)!==school.id)return respond({message:'School not found'},404);
    if(req.method()==='GET')return respond(schoolEditor);
    if(req.method()==='PATCH'){
     if(schoolRecord.approvalStatus==='PENDING_APPROVAL')return respond({message:'This school is already awaiting review'},409);
     if(data.natEmis==='duplicate')return respond({message:'NATEMIS already registered'},409);
     Object.assign(schoolEditor,data);
     Object.assign(schoolRecord,{
      name:schoolEditor.officialInstitutionName, officialInstitutionName:schoolEditor.officialInstitutionName,
      natEmis:schoolEditor.natEmis, telNum:schoolEditor.telNum, approvalStatus:'PENDING_APPROVAL',
      province:schoolEditor.province, sector:schoolEditor.sector,
      instStatus:schoolEditor.instStatus==='OPEN'?'Open':'Closed',
      learners:String(schoolEditor.learners), educators:String(schoolEditor.educators)
     });
     return respond({success:true,message:'School updated'});
    }
   }
   if(path.includes('/delete_institution_by_id/')){
    if(!is('ROLE_ADMIN'))return denied();
    if(schoolDeleted||Number(key)!==school.id)return respond({message:'School not found'},404);
    schoolDeleted=true;return respond({success:true});
   }
   if(key==='find_accredited_institutions'||key==='find_all_institutions'||path.includes('/find_pending_institution/'))return respond(schoolDeleted||(key==='find_accredited_institutions'&&schoolRecord.approvalStatus==='PENDING_APPROVAL')?[]:[schoolRecord]);
   if(path.includes('/find_institution_by_uuid/'))return respond(schoolRecord);
   if(key==='find_all_reported_institution')return respond([reported]);
   if(path.includes('/find_open_reported_institution/'))return respond(Number(key)===3?[reported]:[]);
   if(key==='find_all_incidents')return respond([incident]);
   if(path.includes('/find_my_open_incidents/'))return respond(Number(key)===3?[incident]:[]);
   if(path.includes('/find_reported_institution/'))return respond(key===reported.refNumber?reported:{success:false,errorMessage:'Report not found'});
   if(path.includes('/get_lookup_data/'))return respond(look.get(key as any)||[]);
   if(path.includes('/delete_lookup_data/')){const entity=path.split('/').at(-2) as any;look.set(entity,(look.get(entity)||[]).filter(x=>x.id!==+key));return respond({success:true});}
   if(key==='save_lookup_data'){const list=look.get(data.entityName)||[];const item={...data.data,id:data.data.id||++id,createDate:'2026-01-01'};look.set(data.entityName,[...list.filter(x=>x.id!==item.id),item]);return respond({success:true});}
   if(key==='get_drop_down_options'){
    const d=url.searchParams.get('description')||'';
    const allowed=lookups.some(spec=>spec.entity===d&&!['RejectReason','AppConfig'].includes(d));
    if(!allowed&&!(is('ROLE_ADMIN')&&['RejectReason','AppConfig'].includes(d)))return denied();
    return respond([{id:1,option:'Test '+d,selected:false}]);
   }
   if(key==='get_welcome_data')return respond({success:true,dataPrivacyUrl:'/#/'});
   if(['save_statistic','contact_us','report_bogus_institution','report_incident','register_school','approve_institution','reject_institution','save_investigation','save_incident_investigation','update_address_details'].includes(key))return respond({success:true,message:'Saved'});
   unknown.push(req.method()+' '+path); return respond({error:'Unhandled test API'},404);
  });
  await use(page);
  await info.attach('api-diagnostics',{body:JSON.stringify({unknown,errors,calls},null,2),contentType:'application/json'});
  expect(unknown,'Unmocked local API routes').toEqual([]); expect(errors,'Browser exceptions').toEqual([]);
 },
 signIn:async({page},use)=>{await use(async(alias='admin')=>{await login(page,alias);await expect(page).toHaveURL(/#\/dashboard/);});}
});
export {expect};
