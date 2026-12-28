import { test, expect, open, school } from '../fixtures/test';
import { captureSection } from '../fixtures/page-screenshots';

test('school cards preserve search, field filters, pagination and school details', async ({page}) => {
  const examples = [
    ['Acacia Grove Primary School','Primary','21 Example Road, Pretoria, 0001','012 000 0101'],
    ['Silverleaf Secondary School','Secondary','6 Demo Avenue, Midrand, 1685','011 000 0102'],
    ['Mokgala Combined School','Combined','14 Sample Street, Soweto, 1804','011 000 0103'],
    ['Bluebell Primary School','Primary','25 Example Road, Centurion, 0157','012 000 0104'],
    ['Cedar Ridge Secondary School','Secondary','8 Demo Lane, Sandton, 2196','011 000 0105'],
    ['Maplewood Primary School','Primary','10 Sample Avenue, Tembisa, 1632','011 000 0106'],
  ];
  const data = Array.from({length: 2060}, (_, i) => {
    const [name,phasePED,address,telNum] = examples[i % examples.length];
    return {...school,id:i+1,name:i<6?name:'Sample Primary School '+(i+1),province:'Gauteng',phasePED:i<6?phasePED:'Primary',address,telNum,instStatus:i===4?'Closed':'Open'};
  });
  await page.route(url=>url.pathname.endsWith('/find_accredited_institutions'),route=>route.fulfill({status:200,json:data}));
  await open(page,'');
  const cards=page.locator('.school-result-card');
  await expect(cards).toHaveCount(6);
  await expect(page.locator('.directory-meta')).toContainText('Showing 1–6 of 2,060 schools');
  await captureSection(page.locator('#searchSchool'), 'Public school directory — six cards');
  const b=await cards.first().boundingBox(), c=await cards.nth(1).boundingBox(), d=await cards.nth(2).boundingBox();
  expect(c!.y).toBeGreaterThanOrEqual(b!.y+b!.height);
  expect(d!.y).toBeGreaterThanOrEqual(c!.y+c!.height);
  expect(c!.x).toBe(b!.x);
  await expect(page.getByText('2,054 more schools to explore')).toBeVisible();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth)).toBeLessThanOrEqual(1);
  await page.getByRole('button',{name:'Filters',exact:true}).click();
  await captureSection(page.locator('#directoryFilters'), 'Public directory — expanded filters');
  await page.getByLabel('School phase',{exact:true}).fill('Secondary');
  await expect(cards).toHaveCount(2);
  await page.getByPlaceholder('Search by Keyword').fill('Silverleaf');
  await expect(cards).toHaveCount(1);
  await cards.first().getByRole('button',{name:'More Info'}).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await expect(page.getByRole('dialog')).toContainText('Silverleaf Secondary School');
  await page.getByRole('dialog').getByRole('button',{name:'Ok',exact:true}).click();
  await page.getByRole('button',{name:'Clear search'}).click();
  await page.getByRole('button',{name:'Clear filters'}).click();
  await expect(cards).toHaveCount(6);
  await page.getByRole('button',{name:'Next schools',exact:true}).click();
  await expect(cards).toHaveCount(6);
  await expect(cards.first()).toContainText('Sample Primary School 7');
  await expect(page.locator('.directory-meta')).toContainText('Showing 7–12 of 2,060 schools');
  await page.getByRole('button',{name:'Previous',exact:true}).click();
  await expect(cards.first()).toContainText('Acacia Grove Primary School');
  await page.getByRole('button',{name:'Next schools',exact:true}).click();
  // A keyword reaches records that were not among the first six and resets paging.
  await page.getByPlaceholder('Search by Keyword').fill('Sample Primary School 2060');
  await expect(cards).toHaveCount(1);
  await expect(cards.first()).toContainText('Sample Primary School 2060');
  await expect(page.locator('.directory-meta')).toContainText('Showing 1–1 of 1 school');
  await expect(page.getByRole('button',{name:'Next schools'})).toHaveCount(0);
  await page.getByPlaceholder('Search by Keyword').fill('NOT-A-REAL-SCHOOL');
  await expect(page.getByText('No schools found.',{exact:true})).toBeVisible();
  await expect(cards).toHaveCount(0);
});

test('school card paging handles a partial last page and backs up on both screen sizes', async ({page}) => {
  const records = Array.from({length:8},(_,i)=>({...school,id:i+1,name:'Synthetic School '+(i+1)}));
  await page.route(url=>url.pathname.endsWith('/find_accredited_institutions'),route=>route.fulfill({status:200,json:records}));
  await open(page,'');
  const cards=page.locator('.school-result-card');
  const next=page.getByRole('button',{name:'Next schools',exact:true});
  const previous=page.getByRole('button',{name:'Previous',exact:true});
  await expect(cards).toHaveCount(6);
  await expect(previous).toBeDisabled();
  await next.click();
  await expect(cards).toHaveCount(2);
  await expect(page.locator('.directory-meta')).toContainText('Showing 7–8 of 8 schools');
  await expect(next).toBeDisabled();
  await expect(page.getByText("You've reached the last page")).toBeVisible();
  await previous.click();
  await expect(cards).toHaveCount(6);
  await expect(previous).toBeDisabled();
});
