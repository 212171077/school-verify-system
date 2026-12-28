import {test,expect,open} from '../fixtures/test';
import {capturePage} from '../../e2e/fixtures/page-screenshots';

test('legacy official imports load by default and can be filtered without exposing unreviewed schools',async({page,request})=>{
  const response=await request.get('/api/schools-verify/find_accredited_institutions');
  expect(response.status()).toBe(200);
  const records=await response.json();
  expect(Array.isArray(records)).toBe(true);
  const ids=records.map((record:any)=>record.natEmis);
  for(const included of ['e2e-seed-school','e2e-legacy-madiba']){
    expect(ids).toContain(included);
  }
  for(const excluded of ['e2e-legacy-unlinked','e2e-legacy-prior-approved','e2e-unverified-unknown','e2e-unverified-mismatch','e2e-rejected-import','e2e-pending-import','e2e-legacy-review']){
    expect(ids).not.toContain(excluded);
  }
  expect(records.find((row:any)=>row.natEmis==='e2e-legacy-madiba')).toMatchObject({approvalStatus:'LEGACY_VERIFIED',name:'Madiba Legacy School'});
  await open(page,'');
  const directory=page.locator('.school-card-grid');
  await expect(directory.locator('.school-result-card').first()).toBeVisible();
  await expect(page.locator('.directory-meta')).toContainText(/Showing \d+–\d+ of [\d,]+ schools?/);
  await capturePage(page,'Public directory — default legacy records');
  await page.getByPlaceholder('Search by Keyword').fill('Madiba');
  await expect(directory.locator('.school-result-card')).toHaveCount(1);
  await expect(directory.getByText('Madiba Legacy School',{exact:true})).toBeVisible();
  await capturePage(page,'Public directory — verified legacy school search');
  await page.getByRole('button',{name:'Clear search',exact:true}).click();
  await expect.poll(()=>directory.locator('.school-result-card').count()).toBeGreaterThan(1);
  await page.getByRole('button',{name:'Filters',exact:true}).click();
  await page.getByLabel('School name',{exact:true}).fill('Madiba');
  await expect(directory.locator('.school-result-card')).toHaveCount(1);
  await expect(directory.getByText('Madiba Legacy School',{exact:true})).toBeVisible();
});
