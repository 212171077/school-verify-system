import { captureSection } from '../../e2e/fixtures/page-screenshots';
import {test,expect,open,db,sql,loginApi,getApi,mailCount} from '../fixtures/test';

test('public school search no-match and invalid reference show accurate feedback',async({page})=>{
 await open(page,'');
 await page.getByPlaceholder('Search by Keyword').fill('non-existent-school-e2e');
 await expect(page.locator('.school-result-card').filter({hasText:'E2e Seed School'})).toHaveCount(0);
 await expect(page.getByText('No schools found.',{exact:true})).toBeVisible();
 await page.locator('#referenceNumber').fill('NO-SUCH-REFERENCE-E2E');
 await page.getByRole('button',{name:'Check Status'}).click();
 const dialog=page.locator('.p-dialog:visible');
 await expect(dialog.getByRole('alert')).toContainText('Invalid reference number');
 await expect(dialog).not.toContainText('We have sent an email');
});

test('public report wizard validates and creates a trackable real record',async({page},info)=>{
 const tag=info.project.name, name='E2E Public Wizard '+tag, recipient='wizard-'+tag+'@example.invalid';
 await open(page,'');
 const next=page.getByRole('button',{name:'Next',exact:true});
 await next.click();
 await expect(page.locator('#userName')).toBeVisible();
 await captureSection(page.locator('#reportSchool'), 'Report school — personal details');
 for(const [key,val] of Object.entries({userName:'Synthetic',userSurname:'Wizard',userEmail:'invalid-email',userCellNumber:'0710000000'})){
  await page.locator('#'+key).fill(val);
 }
 await next.click();
 await expect(page.locator('#userEmail')).toBeVisible();
 await page.locator('#userEmail').fill(recipient);
 await next.click();
 await expect(page.locator('#instName')).toBeVisible();
 await captureSection(page.locator('#reportSchool'), 'Report school — school details');
 for(const [key,val] of Object.entries({instName:name,instKnownAs:'Wizard School',additionalInfo:'E2E wizard details'}))await page.locator('#'+key).fill(val);
 await next.click();
 await expect(page.locator('#instAddressLine1')).toBeVisible();
 await captureSection(page.locator('#reportSchool'), 'Report school — address');
 for(const [key,val] of Object.entries({instAddressLine1:'Test Road',instAddressLine2:'',cityName:'Test TownCity',instSuburb:'Test Suburb',instPostalCode:'1234'}))await page.locator('#'+key).fill(val);
 await page.getByRole('button',{name:'Submit',exact:true}).click();
 await expect.poll(()=>db('SELECT COUNT(*) FROM reported_institutions WHERE ref_number IS NOT NULL AND deleted=0 AND institution_name='+sql(name)),{timeout:30000}).toBe('1');
 const reference=db('SELECT ref_number FROM reported_institutions WHERE institution_name='+sql(name));
 await expect.poll(()=>mailCount(recipient,'Investigation Notification - Reference Number: '+reference),{timeout:30000}).toBeGreaterThan(0);
 await expect(page.locator('#userName')).toBeVisible();
});

test('incomplete public school and incident reports are rejected without persistence',async({request},info)=>{
 const tag=info.project.name, name='E2E Invalid School '+tag, desc='E2E Invalid Incident '+tag;
 expect((await request.post('/api/schools-verify/report_bogus_institution',{data:{instName:name,userEmail:'not-a-valid-email'}})).status()).toBe(400);
 expect((await request.post('/api/schools-verify/report_incident',{data:{description:desc,anonymous:false,reporterEmail:'invalid-email'}})).status()).toBe(400);
 expect(db('SELECT COUNT(*) FROM reported_institutions WHERE institution_name='+sql(name))).toBe('0');
 expect(db('SELECT COUNT(*) FROM reported_incidents WHERE description='+sql(desc))).toBe('0');
});

test('anonymous incident preserves attachment and sends reference without persisting identity',async({request},info)=>{
 const tag=info.project.name, desc='E2E Anonymous '+tag, recipient='anon-'+tag+'@example.invalid';
 // Tiny, valid synthetic PNG rather than any real image.
 const image='iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jL8sAAAAASUVORK5CYII=';
 const response=await request.post('/api/schools-verify/report_incident',{data:{
  reporterName:'Previously entered',reporterSurname:'Name',reporterEmail:recipient,reporterCellNumber:'0710000000',
  type:'Other',date:'2026-01-01',time:'10:00',location:'Test Campus',description:desc,anonymous:true,image
 }});
 expect(response.status()).toBe(200);
 await expect.poll(()=>db('SELECT COUNT(*) FROM reported_incidents WHERE ref_number IS NOT NULL AND is_anonymous=1 AND investigator_id IS NOT NULL AND description='+sql(desc)),{timeout:30000}).toBe('1');
 const id=Number(db('SELECT id FROM reported_incidents WHERE description='+sql(desc)));
 const reference=db('SELECT ref_number FROM reported_incidents WHERE id='+id);
 expect(db('SELECT COUNT(*) FROM reported_incidents WHERE id='+id+' AND reporter_email IS NULL AND reporter_name IS NULL AND reporter_surname IS NULL AND reporter_cell_number IS NULL')).toBe('1');
 await expect.poll(()=>mailCount(recipient,'Incident Report Acknowledgment - Reference Number: '+reference),{timeout:30000}).toBeGreaterThan(0);
 expect(db('SELECT COUNT(*) FROM mail_log WHERE to_email LIKE '+sql('%'+recipient+'%'))).toBe('0');
 const admin=await loginApi(request,'admin');
 const list=await getApi(request,'schools-verify/find_all_incidents',admin.token);
 const incident=list.find((row:any)=>row.id===id);
 expect(incident).toBeTruthy();
 expect(incident.anonymous).toBe(true);
 expect(incident.image).toBe(image);
 expect([incident.reporterName,incident.reporterSurname,incident.reporterEmail,incident.reporterCellNumber].join(' ')).not.toMatch(/Previously entered|anon-|0710000000/);
});

test('contact submission validates, persists and sends both notifications',async({request},info)=>{
 const tag=info.project.name, recipient='contact-'+tag+'@example.invalid', message='E2E Contact '+tag+' '+ 'x'.repeat(275);
 expect((await request.post('/api/schools-verify/contact_us',{data:{fullName:'Synthetic Contact',email:recipient,message}})).status()).toBe(400);
 expect((await request.post('/api/schools-verify/contact_us',{data:{fullName:'Synthetic Contact',email:recipient,cellNumber:'+27710000000',message}})).status()).toBe(200);
 await expect.poll(()=>db('SELECT COUNT(*) FROM contact_us WHERE email='+sql(recipient)+' AND phone_number='+sql('0710000000')+' AND message='+sql(message)),{timeout:30000}).toBe('1');
 await expect.poll(()=>mailCount(recipient,'Thank you for Contacting us'),{timeout:30000}).toBeGreaterThan(0);
 await expect.poll(()=>mailCount('support@example.invalid','School Verify Contact us','E2E Contact '+tag),{timeout:30000}).toBeGreaterThan(0);
});

test('welcome configuration and analytics are served by the real backend',async({request},info)=>{
 const config=await request.get('/api/schools-verify/get_welcome_data');
 expect(config.status()).toBe(200);
 expect(await config.json()).toMatchObject({success:true,dataPrivacyUrl:'/#/'});
 const echoRef='E2E-STAT-'+info.project.name;
 expect((await request.post('/api/schools-verify/save_statistic',{data:{echoRef,title:'E2E Audit',description:'Statistic regression',channel:'WEB APP'}})).status()).toBe(200);
 await expect.poll(()=>db('SELECT COUNT(*) FROM statistic WHERE echo_ref='+sql(echoRef)+' AND deleted=0'),{timeout:30000}).toBe('1');
 expect((await request.post('/api/schools-verify/save_statistic',{data:{title:'Invalid'}})).status()).toBe(400);
});
