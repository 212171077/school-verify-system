import { test, expect, open } from '../fixtures/test';
import { capturePage } from '../fixtures/page-screenshots';

test('report and incident status badges and all row actions fit without awkward wrapping', async ({page,signIn},info) => {
  test.setTimeout(90000);
  if(info.project.name==='desktop') await page.setViewportSize({width:1320,height:760});
  const records=['Under Investigation','Submitted','Investigation Pending','Closed'].map((status,i)=>({
    id:100+i,institutionName:'Example Learning Centre '+(i+1),knownAs:'Example School',refNumber:'DEMO'+(100+i),
    additionalInfo:i===0?'A longer synthetic school report describing a concern about documentation and registration. Additional detail should wrap naturally.':'Synthetic report for visual review.',
    type:'School safety',description:i===0?'A longer synthetic incident report describing a concern on the school premises. Additional details should wrap naturally.':'Synthetic incident for visual review.',
    location:'Example school campus',status,createDate:'2026-12-07',date:'2026-12-07',time:'10:00',
    investigatorName:'Demo',reporterName:'Demo',investigationList:[]
  }));
  await page.route(url=>/\/(find_open_reported_institution|find_my_open_incidents)\/\d+$/.test(url.pathname)||/\/(find_all_reported_institution|find_all_incidents)\/?$/.test(url.pathname),route=>{
    const pending=/\/\d+$/.test(new URL(route.request().url()).pathname);
    return route.fulfill({json:pending?records.slice(0,3):records});
  });
  async function inspect(route:string,heading:string,actionCount:number,expectedCount:number) {
    await open(page,'dashboard/pages/'+route);
    await expect(page.getByRole('heading',{name:heading,exact:true})).toBeVisible();
    const rows=page.locator('.sv-record-row');
    await expect(rows).toHaveCount(expectedCount);
    const table=page.locator('.sv-report-list .p-datatable-table-container');
    const layout=await rows.evaluateAll(elements=>elements.map(row=>{
      const status=row.querySelector<HTMLElement>('.sv-status')!;
      const actionButtons=Array.from(row.querySelectorAll<HTMLElement>('.sv-row-actions button'));
      const actions=actionButtons.map(el=>({y:el.getBoundingClientRect().y,width:el.getBoundingClientRect().width,height:el.getBoundingClientRect().height,right:el.getBoundingClientRect().right}));
      const label=Array.from(status.childNodes).filter(n=>n.nodeType===Node.TEXT_NODE&&n.textContent?.trim());
      const textHeights=label.flatMap(n=>{const range=document.createRange();range.selectNodeContents(n);return Array.from(range.getClientRects()).filter(r=>r.width>0).map(r=>r.height)});
      return {status:status.textContent?.trim(),statusHeight:status.getBoundingClientRect().height,textHeights,actions,display:getComputedStyle(row).display,badgeWidth:status.getBoundingClientRect().width};
    }));
    for(const row of layout){
      expect(row.textHeights.length, row.status+' text should occupy one line').toBe(1);
      expect(row.actions).toHaveLength(actionCount);
      expect(new Set(row.actions.map(a=>Math.round(a.y))).size,'action icons must all occupy one row').toBe(1);
      expect(row.actions.every(a=>Math.abs(a.width-row.actions[0].width)<1 && Math.abs(a.height-row.actions[0].height)<1 && Math.abs(a.width-a.height)<1)).toBeTruthy();
      expect(row.display).toBe(info.project.name==='desktop'?'table-row':'grid');
    }
    expect(await table.evaluate(el=>el.scrollWidth-el.clientWidth)).toBeLessThanOrEqual(1);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth)).toBeLessThanOrEqual(1);
    await capturePage(page,heading+' — aligned badges and actions');
  }
  await signIn('investigator');
  await inspect('my-reported-schools','Pending Reported Schools',5,3);
  await inspect('my-incidents','Pending Reported Incidents',5,3);
  await signIn('admin');
  await inspect('all-reported-schools','All Reported Schools',4,4);
  await inspect('all-reported-incidents','All Reported Incidents',4,4);
});
