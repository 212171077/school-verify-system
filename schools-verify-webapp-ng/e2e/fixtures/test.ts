import { test as base, expect, Page } from '@playwright/test';
import { lookups } from './lookups';
export const password='E2ePassword123@';
export const email=(alias:string)=>alias+'@example.invalid';
export const school={id:1,uuid:'e2e-seed-school',name:'E2e Seed School',officialInstitutionName:'E2e Seed School',natEmis:'123456789',dataYear:'2026',instStatus:'Open',province:'Test Province',phasePED:'Primary',address:'10 Test Road',telNum:'0110000000',sector:'Public',learners:'100',educators:'10',learnersAndEducators:'100 Learners and 10 Educators',statusDescription:'Open',image:'assets/images/institution.png'};
export const reported={id:1,success:true,institutionName:'E2e Report desktop',knownAs:'Test School',refNumber:'E2E-desktop',status:'Submitted',additionalInfo:'Synthetic report',investigatorFeedback:'',createDate:'2026-01-01',reporterName:'Synthetic',reporterSurname:'Reporter'};
const incident={id:1,refNumber:'INC-desktop',type:'Synthetic incident desktop',status:'Submitted',location:'Test Campus',description:'Synthetic incident',createDate:'2026-01-01',date:'2026-01-01',time:'10:00'};
const user={id:1,name:'E2E',surname:'Admin',email:email('admin'),username:email('admin'),rsaId:'9001010000010',dob:'1990-01-01',title:'Test Title',gender:'Test Gender',cellNumber:'0710000000',enabled:true,status:'Active',roles:[{id:1,code:'ROLE_ADMIN',description:'Admin'},{id:2,code:'ROLE_USER',description:'User'}],mainRole:'Admin',residentialAddress:null,postalAddress:null,changePassword:false};
const charts={labels:[],datasets:[]};
export async function open(page:Page,route:string){await page.goto('/#/'+route,{waitUntil:'domcontentloaded'});}
export async function login(page:Page,alias='admin',pass=password){
 await open(page,'login');await page.locator('#username').fill(email(alias));await page.locator('#password').fill(pass);await page.locator('#password').press('Tab');await page.getByRole('button',{name:'Log In',exact:true}).press('Enter');
}
export const test=base.extend<{signIn:(alias?:string)=>Promise<void>,calls:{path:string,method:string,data:any}[]}>({
 calls:async({},use)=>{await use([]);},
 page:async({page,context,calls},use,info)=>{
  let id=10;
  const look=new Map(lookups.map(x=>[x.entity,[{id:1,code:'E2E',description:'Test '+x.entity,createDate:'2026-01-01'}]]));
  const unknown:string[]=[];const errors:string[]=[];
  page.on('pageerror',e=>errors.push(e.message));
  await context.route('**/*',async route=>{
   const req=route.request(),url=new URL(req.url()),origin=new URL(info.project.use.baseURL!).origin;
   if(url.origin!==origin){if(['data:','blob:'].includes(url.protocol))return route.continue();return route.abort('blockedbyclient');}
   if(!url.pathname.startsWith('/api/'))return route.continue();
   const path=url.pathname.replace(/\/$/,'');const key=path.split('/').pop()!;let data:any=null;
   if(req.postData())try{data=req.postDataJSON();}catch{}
   calls.push({path,method:req.method(),data});
   const respond=(json:any,status=200)=>route.fulfill({status,contentType:'application/json',body:JSON.stringify(json)});
   if(path.includes('/auth/login')){
    if(data.password!==password)return respond({message:'Invalid login'},401);
    return respond({id:1,username:data.username,email:data.username,token:'synthetic-test-token',roles:['ROLE_ADMIN','ROLE_USER'],changePassword:data.username.startsWith('first-'),menuOptions:{userMenus:[],lookupMenus:[]}});
   }
   if(path.includes('/auth/forgot_password')||path.endsWith('/change_password')) return respond({success:true});
   if(path.includes('/find_user_details_by_id/'))return respond(user);
   if(key==='find_all_user_details')return respond([user]);
   if(key==='find_all_roles')return respond(user.roles);
   if(key==='get_dashboard_statistics')return respond({success:true,totalSchools:1,totalLearners:100,totalEducators:10,totalOpenSchools:1,totalReportedIncidents:1,totalReportedSchools:1,totalOpenTasks:0,incidentsChartData:charts,schoolsChartData:charts,tasksChartData:charts});
   if(path.includes('/find_tasks_by_user_id/'))return respond([]);
   if(key==='find_accredited_institutions'||key==='find_all_institutions'||path.includes('/find_pending_institution/'))return respond([school]);
   if(path.includes('/find_institution_by_uuid/'))return respond(school);
   if(key==='find_all_reported_institution'||path.includes('/find_open_reported_institution/'))return respond([reported]);
   if(key==='find_all_incidents'||path.includes('/find_my_open_incidents/'))return respond([incident]);
   if(path.includes('/find_reported_institution/'))return respond(key===reported.refNumber?reported:{success:false,errorMessage:'Report not found'});
   if(path.includes('/get_lookup_data/'))return respond(look.get(key as any)||[]);
   if(path.includes('/delete_lookup_data/')){const entity=path.split('/').at(-2) as any;look.set(entity,(look.get(entity)||[]).filter(x=>x.id!==+key));return respond({success:true});}
   if(key==='save_lookup_data'){const list=look.get(data.entityName)||[];const item={...data.data,id:data.data.id||++id,createDate:'2026-01-01'};look.set(data.entityName,[...list.filter(x=>x.id!==item.id),item]);return respond({success:true});}
   if(key==='get_drop_down_options'){const d=url.searchParams.get('description')||'Option';return respond([{id:1,option:'Test '+d,selected:false}]);}
   if(key==='get_welcome_data')return respond({success:true,dataPrivacyUrl:'/#/'});
   if(['save_statistic','contact_us','report_bogus_institution','register_school','approve_institution','reject_institution','save_investigation','save_incident_investigation','update_user_details','update_address_details','register_user','update_password','update_profile_image'].includes(key))return respond({success:true,message:'Saved'});
   unknown.push(req.method()+' '+path); return respond({error:'Unhandled test API'},404);
  });
  await use(page);
  await info.attach('api-diagnostics',{body:JSON.stringify({unknown,errors,calls},null,2),contentType:'application/json'});
  expect(unknown,'Unmocked local API routes').toEqual([]); expect(errors,'Browser exceptions').toEqual([]);
 },
 signIn:async({page},use)=>{await use(async(alias='admin')=>{await login(page,alias);await expect(page).toHaveURL(/#\/dashboard/);});}
});
export {expect};
