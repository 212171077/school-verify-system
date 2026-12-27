import {createHmac} from 'node:crypto';
import {test,expect,db,sql,password,email,loginApi,getApi,postApi,findMail,mailCount} from '../fixtures/test';

const profile = (account: {id:number,email:string}, surname='Updated') => ({
 id:account.id,name:'Synthetic',surname,email:account.email,cellNumber:'0712345678',
 title:{option:'Test Title'},gender:{option:'Test Gender'},idNumber:'9001010000310',roles:['ROLE_USER']
});
const address = (userId:number) => ({
 userId,addressType:'RESIDENTIAL_ADDRESS',addressLine1:'10 Test Road',addressLine2:'Test Suburb',
 addressLine3:'Test Town',addressLine4:'Gauteng',code:'1234'
});
const image = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+j9MsAAAAASUVORK5CYII=';
const headers = (token:string) => ({Authorization:'Bearer '+token});
const decodeClaims = (token:string) => JSON.parse(Buffer.from(token.split('.')[1],'base64url').toString('utf8'));

// Only the committed disposable-stack synthetic signing key is used. Establish that the
// candidate decoding reproduces a real token's signature before altering test claims.
function mutateSignedClaims(token:string, updates:Record<string,unknown>) {
 const [head,body,signature] = token.split('.');
 const secret='school-verify-e2e-only-synthetic-jwt-secret';
 const keys=[Buffer.from(secret,'base64'),Buffer.from(secret.replace(/[^A-Za-z0-9+/=]/g,''),'base64'),Buffer.from(secret)];
 const sign=(key:Buffer,payload:string)=>createHmac('sha512',key).update(head+'.'+payload).digest('base64url');
 const key=keys.find(key=>sign(key,body)===signature);
 expect(key,'Synthetic test signing key matches the issued token').toBeTruthy();
 const amended=Buffer.from(JSON.stringify({...decodeClaims(token),...updates})).toString('base64url');
 return head+'.'+amended+'.'+sign(key!,amended);
}

test('JWT refresh is bound to the authenticated account; expired, malformed and forged identity claims are rejected',async({request})=>{
 const worker=await loginApi(request,'worker');
 const admin=await loginApi(request,'admin');
 expect((await request.get('/api/auth/refresh_token_expiry_time/'+worker.email)).status()).toBe(401);
 expect((await request.get('/api/auth/refresh_token_expiry_time/'+admin.email,{headers:headers(worker.token)})).status()).toBe(403);
 // Even administrators cannot refresh another user's session.
 expect((await request.get('/api/auth/refresh_token_expiry_time/'+worker.email,{headers:headers(admin.token)})).status()).toBe(403);
 const refreshed=await getApi(request,'auth/refresh_token_expiry_time/'+worker.email,worker.token);
 expect(refreshed.id).toBe(worker.id);expect(refreshed.roles).toEqual(['ROLE_USER']);
 const claims=decodeClaims(refreshed.token);
 expect(claims.sub).toBe(worker.email);expect(claims.aud).toBe('USER_'+worker.id);expect(claims.iss).toBe('School Verify');
 expect(claims.exp-claims.iat).toBeGreaterThanOrEqual(3599);
 expect(claims.exp-claims.iat).toBeLessThanOrEqual(3601);
 const self='user/find_user_details_by_id/'+worker.id;
 expect((await getApi(request,self,refreshed.token)).id).toBe(worker.id);
 const past=Math.floor(Date.now()/1000)-60;
 const badTokens=[
  'not-a-token',
  mutateSignedClaims(worker.token,{iat:past-60,exp:past}),
  mutateSignedClaims(worker.token,{aud:'USER_'+admin.id}),
  mutateSignedClaims(worker.token,{iss:'Tertiary Verify'}),
 ];
 for(const token of badTokens) {
  expect((await request.get('/api/'+self,{headers:headers(token)})).status()).toBe(401);
  expect((await request.get('/api/auth/refresh_token_expiry_time/'+worker.email,{headers:headers(token)})).status()).toBe(401);
 }
});

test('normal users cannot access or mutate other accounts; admin management does not bypass password ownership', async({request})=>{
 const worker=await loginApi(request,'worker'), supervisor=await loginApi(request,'supervisor'), admin=await loginApi(request,'admin');
 const before=db('SELECT password FROM users WHERE id='+supervisor.id);
 const priorSurname=db('SELECT surname FROM users WHERE id='+supervisor.id);
 expect((await request.get('/api/user/find_user_details_by_id/'+supervisor.id,{headers:headers(worker.token)})).status()).toBe(403);
 expect((await getApi(request,'user/find_user_details_by_id/'+worker.id,worker.token)).id).toBe(worker.id);
 expect((await getApi(request,'user/find_user_details_by_id/'+supervisor.id,admin.token)).id).toBe(supervisor.id);
 const forced={userId:supervisor.id,newPassword:'RejectedPassword123@',confirmPassword:'RejectedPassword123@'};
 const ordinary={...forced,oldPassword:password};
 for(const [path,body] of [
  ['update_user_details',profile(supervisor)],
  ['update_address_details',address(supervisor.id)],
  ['update_profile_image',{userId:supervisor.id,image}],
  ['change_password',forced],['update_password',ordinary],
 ] as [string,unknown][]) {
  expect((await postApi(request,'user/'+path,worker.token,body)).status()).toBe(403);
 }
 for(const [path,body] of [['change_password',forced],['update_password',ordinary]] as [string,unknown][]) {
  expect((await postApi(request,'user/'+path,admin.token,body)).status()).toBe(403);
 }
 const ownForced={...forced,userId:worker.id};
 expect((await postApi(request,'user/change_password',worker.token,ownForced)).status()).toBe(403);
 expect(db('SELECT password FROM users WHERE id='+supervisor.id)).toBe(before);
 expect(db('SELECT surname FROM users WHERE id='+supervisor.id)).toBe(priorSurname);
 // A user cannot claim an existing account's email through their own profile.
 const duplicate={...profile(worker),email:admin.email.toUpperCase()};
 expect((await postApi(request,'user/update_user_details',worker.token,duplicate)).status()).toBe(400);
 expect(db('SELECT email FROM users WHERE id='+worker.id)).toBe(worker.email);
});

test('new user can complete forced password change exactly once, then update own profile, address, image and password',async({request},info)=>{
 const admin=await loginApi(request,'admin');
 const alias='account-security-'+info.project.name, recipient=email(alias);
 const registration={...profile({id:0,email:recipient},'SecurityTest'),id:null,idNumber:info.project.name==='desktop'?'9001010000410':'9001010000420'};
 expect((await postApi(request,'user/register_user',admin.token,registration)).status()).toBe(200);
 expect(db('SELECT enabled+0 FROM users WHERE email='+sql(recipient))).toBe('1');
 await expect.poll(()=>mailCount(recipient,'School Verify Account Created'),{timeout:30000}).toBeGreaterThan(0);
 const created=await findMail(recipient,'School Verify Account Created');
 const temporary=(created?.HTML||'').match(/<strong>Password:<\/strong>\s*([a-zA-Z]+)\s*<\/li>/)?.[1];
 expect(temporary,'Captured temporary password is synthetic and belongs to the new test account').toBeTruthy();
 const initial=await loginApi(request,alias,temporary);
 expect(initial.changePassword).toBe(true);
 const desired='SecurityPassword123@';
 const change={userId:initial.id,newPassword:desired,confirmPassword:desired};
 // Until the forced change succeeds, the temporary credentials cannot exercise any other
 // protected operations. Public endpoints still work as anonymous requests.
 expect((await request.get('/api/user/find_user_details_by_id/'+initial.id,{headers:headers(initial.token)})).status()).toBe(401);
 expect((await request.get('/api/auth/refresh_token_expiry_time/'+recipient,{headers:headers(initial.token)})).status()).toBe(401);
 expect((await postApi(request,'user/update_password',initial.token,{...change,oldPassword:temporary})).status()).toBe(401);
 expect((await request.get('/api/schools-verify/find_accredited_institutions',{headers:headers(initial.token)})).status()).toBe(200);
 const previouslyIssuedNormalToken=mutateSignedClaims(initial.token,{passwordChangeRequired:false});
 expect((await postApi(request,'user/change_password',previouslyIssuedNormalToken,change)).status()).toBe(401);
 expect((await postApi(request,'user/change_password',initial.token,{...change,confirmPassword:desired.toUpperCase()})).status()).toBe(400);
 expect(db('SELECT change_password+0 FROM users WHERE id='+initial.id)).toBe('1');
 expect((await postApi(request,'user/change_password',initial.token,change)).status()).toBe(200);
 expect(db('SELECT change_password+0 FROM users WHERE id='+initial.id)).toBe('0');
 const session=await loginApi(request,alias,desired);
 expect(session.changePassword).toBe(false);
 expect((await postApi(request,'user/change_password',session.token,change)).status()).toBe(403);
 expect((await postApi(request,'user/update_user_details',session.token,{...profile(session,'ProfileOwner'),idNumber:registration.idNumber})).status()).toBe(200);
 expect((await postApi(request,'user/update_address_details',session.token,address(session.id))).status()).toBe(200);
 expect((await postApi(request,'user/update_profile_image',session.token,{userId:session.id,image})).status()).toBe(200);
 const detail=await getApi(request,'user/find_user_details_by_id/'+session.id,session.token);
 expect(detail.surname).toBe('ProfileOwner');
 expect(detail.residentialAddress.addressLine1).toBe('10 Test Road');
 expect(detail.image).toBeTruthy();
 expect(db("SELECT COUNT(*) FROM users u JOIN address a ON u.residential_address=a.id WHERE u.id="+session.id+" AND a.address_line_1='10 Test Road'")).toBe('1');
 const next='NewSecurityPassword123@';
 const update={userId:session.id,newPassword:next,confirmPassword:next,oldPassword:desired};
 expect((await postApi(request,'user/update_password',session.token,{...update,oldPassword:'IncorrectOldPassword123@'})).status()).toBe(400);
 expect((await postApi(request,'user/update_password',session.token,{...update,confirmPassword:next.toUpperCase()})).status()).toBe(400);
 expect((await postApi(request,'user/update_password',session.token,update)).status()).toBe(200);
 // Both notifications arrive, but neither may expose a user-selected password.
 await expect.poll(()=>mailCount(recipient,'Password Updated Successfully'),{timeout:30000}).toBeGreaterThanOrEqual(2);
 expect(await mailCount(recipient,'Password Updated Successfully',desired)).toBe(0);
 expect(await mailCount(recipient,'Password Updated Successfully',next)).toBe(0);
 expect((await loginApi(request,alias,next)).changePassword).toBe(false);
 const oldLogin=await request.post('/api/auth/login',{data:{username:recipient,password:desired}});
 expect([400,401,403]).toContain(oldLogin.status());
 // Admin may manage ordinary details, but deletion revokes even an already-issued JWT.
 const active=await loginApi(request,alias,next);
 expect((await postApi(request,'user/update_user_details',admin.token,{...profile(active,'ManagedByAdmin'),idNumber:registration.idNumber})).status()).toBe(200);
 expect(db('SELECT surname FROM users WHERE id='+active.id)).toBe('ManagedByAdmin');
 expect((await request.delete('/api/user/delete_user_by_id/'+active.id,{headers:headers(admin.token)})).status()).toBe(200);
 expect((await request.get('/api/user/find_user_details_by_id/'+active.id,{headers:headers(active.token)})).status()).toBe(401);
 expect((await request.get('/api/auth/refresh_token_expiry_time/'+recipient,{headers:headers(active.token)})).status()).toBe(401);
});

test('disabled account is rejected by both password login and signed-token authentication',async({request})=>{
 const worker=await loginApi(request,'worker'), disabledEmail=email('disabled');
 const disabledId=Number(db('SELECT id FROM users WHERE email='+sql(disabledEmail)));
 expect(disabledId).toBeGreaterThan(0);
 const rejected=await request.post('/api/auth/login',{data:{username:disabledEmail,password}});
 expect([400,401,403]).toContain(rejected.status());
 const disabledToken=mutateSignedClaims(worker.token,{sub:disabledEmail,aud:'USER_'+disabledId});
 expect((await request.get('/api/user/find_user_details_by_id/'+disabledId,{headers:headers(disabledToken)})).status()).toBe(401);
});
