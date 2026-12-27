import {test} from '../fixtures/test';
import {lookups} from '../fixtures/lookups';
import {lookupCrud} from '../fixtures/lookup-flow';
for(const spec of lookups) test(spec.heading+' create, edit, search, delete',async({page,signIn},info)=>{
 await signIn(); await lookupCrud(page,spec,info.project.name==='desktop'?'D':'M');
});
