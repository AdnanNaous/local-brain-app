import {build} from 'esbuild';
import {mkdir,cp,readFile,writeFile} from 'node:fs/promises';
await mkdir('public/vendor',{recursive:true});
await build({entryPoints:['scripts/document-worker.mjs'],outfile:'public/document-worker.js',bundle:true,platform:'browser',format:'iife',target:'es2022',minify:true,legalComments:'eof'});
for(const [from,to] of [['pdfjs-dist/build/pdf.min.mjs','pdf.min.mjs'],['pdfjs-dist/build/pdf.worker.min.mjs','pdf.worker.min.mjs'],['pdfjs-dist/cmaps','cmaps'],['pdfjs-dist/standard_fonts','standard_fonts'],['pdfjs-dist/wasm','pdf-wasm'],['@zip.js/zip.js/dist/zip-module.wasm','zip-module.wasm']])await cp('node_modules/'+from,'public/vendor/'+to,{recursive:true});
await cp('scripts/pdf-compat.js','public/vendor/pdf-compat.js');for(const file of ['pdf.min.mjs','pdf.worker.min.mjs']){const target='public/vendor/'+file;await writeFile(target,"import './pdf-compat.js';\n"+await readFile(target,'utf8'));}
let licenses='';for(const pkg of ['pdfjs-dist','pdf-lib','xlsx','@zip.js/zip.js'])for(const file of ['LICENSE','LICENSE.txt'])try{licenses+='\n'+pkg+'\n'+await readFile('node_modules/'+pkg+'/'+file,'utf8');break;}catch{}
await writeFile('public/vendor/LICENSES.txt',licenses);console.log('Built local document worker and self-hosted PDF assets.');
