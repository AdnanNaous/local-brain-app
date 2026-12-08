import {build} from 'esbuild';
await build({entryPoints:['scripts/calculator-worker.ts'],outfile:'public/calculator-worker.js',bundle:true,minify:true,format:'iife',platform:'browser',target:'es2022',legalComments:'eof'});
console.log('Built isolated scientific calculator worker.');
