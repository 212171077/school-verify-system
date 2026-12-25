// Clean checkouts contain theme Sass sources, not the generated CSS.
import { readdirSync, writeFileSync } from 'node:fs';
import { compile } from 'sass';
for (const folder of ['src/assets/theme','src/assets/layout/css']) {
  for (const file of readdirSync(folder).filter(name => name.endsWith('.scss'))) {
    const input = folder + '/' + file;
    writeFileSync(input.replace(/\.scss$/, '.css'), compile(input, {style:'compressed', quietDeps:true}).css);
  }
}
