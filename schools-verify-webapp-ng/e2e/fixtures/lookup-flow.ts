import { capturePage } from './page-screenshots';
import { expect, Page } from '@playwright/test';
import { lookups } from './lookups';
export async function lookupCrud(page:Page,spec:typeof lookups[number],tag:string,assertDb?:(description:string,count:number)=>void) {
 const original='E2E '+spec.entity+' '+tag, revised=original+' updated';
 await page.goto('/#/dashboard/pages/lookups/'+spec.route);
 await expect(page.getByRole('heading',{name:spec.heading,exact:true})).toBeVisible();
 const form=page.locator('#mainForm'), inputs=form.locator('input[pinputtext]'), submit=form.getByRole('button',{name:'Submit'});
 await expect(submit).toBeDisabled();
 await inputs.nth(0).fill(original);await inputs.nth(1).fill('SV'+tag);
 await submit.click();
 const search=page.getByPlaceholder('Search Keyword');
 await search.fill(original);
 let row=page.locator('p-table tbody tr').filter({hasText:original});
 await expect(row).toBeVisible();assertDb?.(original,1);
 await capturePage(page, spec.heading + ' lookup');
 await row.getByRole('button',{name:'Edit lookup',exact:true}).click();
 await expect(inputs.nth(0)).toHaveValue(original);
 await capturePage(page, spec.heading + ' edit');
 await inputs.nth(0).fill(revised);await submit.click();
 await search.fill(revised);
 row=page.locator('p-table tbody tr').filter({hasText:revised});
 await expect(row).toBeVisible();assertDb?.(revised,1);assertDb?.(original,0);
 await row.getByRole('button',{name:'Delete lookup',exact:true}).click();
 await page.getByRole('alertdialog').last().getByRole('button',{name:'Yes'}).click();
 await expect(row).toHaveCount(0);assertDb?.(revised,0);
}
