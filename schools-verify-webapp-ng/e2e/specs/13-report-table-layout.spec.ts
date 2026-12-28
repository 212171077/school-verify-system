import { test, expect, open } from '../fixtures/test';
import { capturePage } from '../fixtures/page-screenshots';

test('report and incident status badges, primary actions and menu fit without awkward wrapping', async ({page,signIn},info) => {
  test.setTimeout(90000);
  if(info.project.name==='desktop') await page.setViewportSize({width:1320,height:760});
  const records=['Under Investigation','Submitted','Investigation Pending','Closed'].map((status,i)=>({
    id:100+i,institutionName:'Example Learning Centre '+(i+1),knownAs:'Example School',refNumber:'DEMO'+(100+i),
    additionalInfo:i===0?'A longer synthetic school report describing a concern about documentation and registration. Additional detail should wrap naturally.':'Synthetic report for visual review.',
    type:'School safety',description:i===0?'A longer synthetic incident report describing a concern on the school premises. Additional details should wrap naturally.':'Synthetic incident for visual review.',
    location:'Example school campus',status,createDate:'2026-12-07',date:'2026-12-07',time:'10:00',
    investigatorName:'Demo Investigator '+(i+1),reporterName:'Demo Reporter '+(i+1),investigationList:[]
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
      expect(row.actions.every(a=>Math.abs(a.height-row.actions[0].height)<1)).toBeTruthy();
      const more=row.actions.at(-1)!;
      expect(Math.abs(more.width-more.height)).toBeLessThanOrEqual(1);
      expect(row.display).toBe(info.project.name==='desktop'?'table-row':'grid');
    }
    expect(await table.evaluate(el=>el.scrollWidth-el.clientWidth)).toBeLessThanOrEqual(1);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth)).toBeLessThanOrEqual(1);
    await expect(rows.first()).not.toContainText('A longer synthetic');
    await capturePage(page,heading+' — compact records');
    const row=rows.nth(1);
    const menuButton=row.getByRole('button',{name:'More actions',exact:true});
    await menuButton.click();
    const menu=page.getByRole('menu');
    await expect(menu.getByRole('menuitem')).toHaveText(['View investigator',"View reporter's details",'View investigation history']);
    await capturePage(page,heading+' — action menu');
    await menu.press('Escape');
    await expect(menu).toBeHidden();
    // The menu is scoped to the selected record, even with multiple rows.
    await menuButton.click();
    await menu.getByRole('menuitem',{name:"View reporter's details",exact:true}).click();
    const reporter=page.getByRole('dialog',{name:"Reporter's Details"});
    await expect(reporter).toContainText('Demo Reporter 2');
    await reporter.getByRole('button',{name:'Ok',exact:true}).click();
    await rows.first().getByRole('button',{name:'More actions',exact:true}).click();
    await menu.getByRole('menuitem',{name:"View reporter's details",exact:true}).click();
    await expect(reporter).toContainText('Demo Reporter 1');
    await reporter.getByRole('button',{name:'Ok',exact:true}).click();
    // Two distinct rows verify the row context; the narrative remains in Details.
    await rows.first().getByRole('button',{name:/View (school|incident) details/}).click();
    const dialog=page.getByRole('dialog');
    await expect(dialog).toContainText('DEMO100');
    await expect(dialog).toContainText('A longer synthetic');
    await dialog.getByRole('button',{name:'Ok',exact:true}).click();
    await row.getByRole('button',{name:/View (school|incident) details/}).click();
    await expect(dialog).toContainText('DEMO101');
    await dialog.getByRole('button',{name:'Ok',exact:true}).click();
  }
  await signIn('investigator');
  await inspect('my-reported-schools','Pending Reported Schools',3,3);
  await inspect('my-incidents','Pending Reported Incidents',3,3);
  await signIn('admin');
  await inspect('all-reported-schools','All Reported Schools',2,4);
  await inspect('all-reported-incidents','All Reported Incidents',2,4);
});
