import {test,expect,db,sql,loginApi,postApi,getApi,mailCount} from '../fixtures/test';
test('admin registers, edits and deletes a synthetic user',async({request},info)=>{
 const admin=await loginApi(request,'admin'), email='new-user-'+info.project.name+'@example.invalid';
 const data={name:'Test',surname:'Created',email,cellNumber:'0710000000',title:{option:'Test Title'},gender:{option:'Test Gender'},idNumber:info.project.name==='desktop'?'9001010000210':'9001010000220',roles:['ROLE_INV']};
 const response=await postApi(request,'user/register_user',admin.token,data);expect(response.status()).toBe(200);
 const id=Number(db('SELECT id FROM users WHERE email='+sql(email)));expect(id).toBeGreaterThan(0);
 expect(db("SELECT COUNT(*) FROM user_roles ur JOIN role r ON ur.role_id=r.id WHERE ur.user_id="+id+" AND r.code='ROLE_INV'")).toBe('1');
 await expect.poll(()=>mailCount(email,'School Verify Account Created'),{timeout:30000}).toBeGreaterThan(0);
 expect((await postApi(request,'user/update_user_details',admin.token,{...data,id,surname:'Updated'})).status()).toBe(200);
 expect(db('SELECT surname FROM users WHERE id='+id)).toBe('Updated');
 expect((await request.delete('/api/user/delete_user_by_id/'+id,{headers:{Authorization:'Bearer '+admin.token}})).status()).toBe(200);
 expect(db('SELECT deleted+0 FROM users WHERE id='+id)).toBe('1');
});
