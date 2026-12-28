import {test,expect,open,school} from '../fixtures/test';

test('empty directory warns that records are unavailable; retry restores default list and filters',async({page})=>{
  let requests=0;
  const data=[school,{...school,id:2,name:'Madiba Legacy School',natEmis:'TEST-MADIBA',approvalStatus:'LEGACY_VERIFIED'}];
  await page.route(url=>url.pathname.endsWith('/find_accredited_institutions'),route=>{
    requests++;
    return route.fulfill({status:200,json:requests===1?[]:data});
  });
  await open(page,'');
  await expect(page.getByText('The school directory currently has no records.',{exact:false})).toBeVisible();
  await expect(page.getByText('School records are currently unavailable. Try again later.',{exact:false})).toBeVisible();
  await page.getByRole('button',{name:'Retry',exact:true}).click();
  const rows=page.locator('.school-result-card');
  await expect(rows).toHaveCount(2);
  await page.getByPlaceholder('Search by Keyword').fill('Madiba');
  await expect(rows).toHaveCount(1);
  await expect(rows.first()).toContainText('Madiba Legacy School');
  await page.getByRole('button',{name:'Clear search',exact:true}).click();
  await expect(rows).toHaveCount(2);
  await page.getByRole('button',{name:'Filters',exact:true}).click();
  await page.getByLabel('School name',{exact:true}).fill('Madiba');
  await expect(rows).toHaveCount(1);
  await expect(rows.first()).toContainText('Madiba Legacy School');
});
