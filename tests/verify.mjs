import {quotaFixture} from './quota-fixture.mjs';
import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import ts from 'typescript';
const require=createRequire(import.meta.url);
function load(file,imports={}){const source=ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,jsx:ts.JsxEmit.ReactJSX}}).outputText;const exports={};vm.runInNewContext(source,{exports,require:(name)=>imports[name]??(name.startsWith('.')&&['.ts','.tsx'].some(ext=>fs.existsSync(file.split('/').slice(0,-1).join('/')+'/'+name+ext))?load(['.ts','.tsx'].map(ext=>file.split('/').slice(0,-1).join('/')+'/'+name+ext).find(path=>fs.existsSync(path)),imports):require(name)),crypto:globalThis.crypto,Blob,URL,Response,TextEncoder,TextDecoder,setTimeout,console});return exports;}
const library=load('app/shape-library.ts');const model=load('app/model.ts',{'./shape-library':library});const b=model.exampleBoard();assert(model.boardSchema.safeParse(b).success);assert(!model.boardSchema.safeParse({...b,items:[{...b.items[0],color:'url(javascript:x)'}]}).success);assert(!model.boardSchema.safeParse({...b,height:Infinity}).success);
const shapes=load('app/shapes.ts',{'./model':model,'./shape-library':library});
const connections=load('app/connections.ts',{'./model':model});const templates=load('app/workspace-templates.ts',{'./brush-library':load('app/brush-library.ts',{}),'./model':model,'./shapes':shapes,'./connections':connections});
const out=load('app/export.ts',{'./brush-library':load('app/brush-library.ts'),'./connections':connections,'./shapes':shapes,'./model':model,'./math-layout':load('app/math-layout.ts'),'./image-store':{}});const evil={...b,items:[{...b.items[0],text:'<script>alert("x")</script> & <svg onload="x">'}]};const svg=out.boardSvg(evil);assert(!svg.includes('<script>'));assert(svg.includes('&lt;script&gt;'));assert(svg.includes('&amp;'));assert(svg.startsWith('<svg'));assert.equal(out.wrapText({...b.items[0],text:'line one\nline two'}).length,2);
let user={userId:'alice'};const records=new Map();
const db={prepare(sql){let p=[];return {bind(...args){p=args;return this;},async all(){return {results:[...records.entries()].filter(([k])=>k.startsWith(p[0]+':')).map(([,r])=>r)};},async first(){if(sql.includes('count(*)'))return {total:[...records.keys()].filter(k=>k.startsWith(p[0]+':')).length};return records.get(p[0]+':'+p[1])??null;},async run(){if(sql.startsWith('INSERT')){const [owner,id,document,updated,deleted]=p,k=owner+':'+id;if(records.has(k))return {meta:{changes:0}};records.set(k,{document,revision:1,deleted});return {meta:{changes:1}};}const [document,updated,deleted,owner,id,revision]=p,k=owner+':'+id,r=records.get(k);if(!r||r.revision!==revision)return {meta:{changes:0}};records.set(k,{document,revision:revision+1,deleted});return {meta:{changes:1}};}}}};
const api=load('app/api/boards/route.ts',{'cloudflare:workers':{env:{DB:db}},'../../chatgpt-auth':{getChatGPTUser:async()=>user},'../../model':model});
function request(board,headers={}){return new Request('https://boarder.test/api/boards',{method:'PUT',headers:{'content-type':'application/json','origin':'https://boarder.test',...headers},body:JSON.stringify(board)});}
user=null;assert.equal((await api.GET()).status,401);assert.equal((await api.PUT(request(b))).status,401);user={userId:'alice'};
assert.equal((await api.PUT(request(b,{'origin':'https://evil.test'}))).status,403);
assert.equal((await api.PUT(request(b,{'sec-fetch-site':'cross-site'}))).status,403);
assert.equal((await api.PUT(request(b,{'origin':'not-a-url'}))).status,403);
let canceled=false;const overflow=new ReadableStream({pull(c){c.enqueue(new Uint8Array(100000));},cancel(){canceled=true;}});assert.equal((await api.PUT(new Request('https://boarder.test/api/boards',{method:'PUT',headers:{'content-type':'application/json'},body:overflow,duplex:'half'}))).status,413);assert(canceled,'Oversized board stream is canceled before buffering the whole request');
assert.equal((await api.PUT(request({...b,height:-1}))).status,400);
assert.equal((await api.PUT(request(b,{'content-type':'text/plain'}))).status,415);
let r=await api.PUT(request(b));assert.equal(r.status,200);assert.equal((await r.json()).revision,1);
assert.equal((await api.PUT(request(b))).status,409);
r=await api.PUT(request({...b,revision:1,title:'new'}));assert.equal(r.status,200);assert.equal((await r.json()).revision,2);
assert.equal((await api.PUT(request({...b,revision:1,title:'stale'}))).status,409);
user={userId:'bob'};assert.equal((await (await api.GET()).json()).boards.length,0);assert.equal((await api.PUT(request({...b,revision:2,title:'steal'}))).status,409);assert.equal(records.get('alice:'+b.id).revision,2);
assert.equal((await api.PUT(request(b))).status,200);assert.equal(records.size,2);
user={userId:'alice'};assert.equal((await (await api.GET()).json()).boards[0].title,'new');
assert.equal((await api.PUT(request({...b,revision:2,deleted:true}))).status,200);assert.equal((await (await api.GET()).json()).boards[0].deleted,true);
console.log('PASS: schemas, safe SVG export, authentication, origin restrictions, input validation, ownership isolation, revision conflicts and deletion tombstones.');

const interactions=load('app/interactions.ts',{'./model':model});
const added=interactions.blockAt(b,'code',1599,9999,'#252925');
assert(model.itemSchema.safeParse(added).success);
assert(added.x+added.w>1600&&added.x+added.w<=model.MAX_CANVAS);assert(added.y+added.h<=100000);
assert(interactions.isTap(0));assert(interactions.isTap(5));assert(!interactions.isTap(6));assert(!interactions.isTap(0,true));
console.log('PASS: inserted blocks fit inside the board; tap recognition excludes drags and canceled gestures.');
const math=load('app/math-engine.ts');
for(const tex of ['x^2+y^2=r^2','\\frac{1}{2}','\\int_0^1 x^2 dx','\\sum_{i=1}^{n}i','\\begin{pmatrix}1&2\\\\3&4\\end{pmatrix}']){const result=math.renderEquation(tex);assert.equal(result.error,'');assert(result.svg.includes('<path'));assert(result.width>0&&result.height>0);assert(!result.svg.includes('<script'));assert(!result.svg.includes('href="http'));}
assert(math.renderEquation('\\frac{').error);assert(math.renderEquation('\\href{javascript:alert(1)}{x}').error);assert(math.renderEquation('x'.repeat(8001)).error);
const formula=interactions.blockAt(b,'math',400,300,'#252925');formula.text='\\frac{1}{2}';assert(model.boardSchema.safeParse({...b,items:[formula]}).success);
const rendered=math.renderEquation(formula.text),mathExport=out.boardSvg({...b,theme:'black',items:[formula]},{[formula.id]:rendered});assert(mathExport.includes('<path'));assert(mathExport.includes('Equation'));assert(mathExport.includes('#000000'));assert(!mathExport.includes('currentColor'));
for(const [width,height] of [[320,750],[770,594],[1440,850],[2560,1100]]){const fit=interactions.canvasDimensions(width,height,1,1100),dims=interactions.canvasDimensions(width,height,fit.zoom,1100);assert(Math.abs(1600*fit.zoom-width)<.001);assert(dims.height*fit.zoom>=height);}
assert(!out.boardSvg(b).includes('paper-grain'));assert(!out.boardSvg(b).includes('url(#fibers)'));assert(out.boardSvg(b).includes('#ffffff'));
console.log('PASS: viewport ratio and coverage, math schema compatibility, fractions/integrals/sums/matrices, malformed/unsafe input, neutral black export and vector equation export.');
const long={...b,height:22000,items:[{...b.items[0],y:18000,text:'Last idea'}]};
assert(model.boardSchema.safeParse(long).success);
assert(interactions.extendForScroll(1100,0,500,1100,1)===1100);
assert(interactions.extendForScroll(1100,590,500,1100,1)>1100);
assert.equal(interactions.extendForScroll(100000,99500,500,100000,1),100000);
for(const [format,w,h] of [['pdf',1600,2200],['docx',1600,2200]]){const p=out.exportPlan(long,format);assert.equal(p.width,w);assert.equal(p.height,h);assert(p.pages*p.logicalHeight>=out.contentHeight(long));assert((p.pages-1)*p.logicalHeight<out.contentHeight(long));}
for(const format of ['png','png4k','png720']){const p=out.exportPlan(long,format);assert.equal(p.pages,1);assert.equal(p.logicalWidth,out.imageExportArea(long).w);assert.equal(p.logicalHeight,out.imageExportArea(long).h);assert(p.width*p.height<=16000000);assert(p.width<=8192&&p.height<=8192);assert(Math.abs(p.width/p.logicalWidth-p.height/p.logicalHeight)<=Math.max(1/p.logicalWidth,1/p.logicalHeight));}
const layout=load('app/math-layout.ts'),frac=layout.equationSize(rendered.width,rendered.height,480,36);assert(frac.width>=100);assert.equal(layout.equationSize(1200,400,480,36).width,480);
const tpl=load('app/block-editor.tsx',{'./model':model,'./math-preview':{},'./code-editor':{}}).templates;for(const t of tpl){const r=math.renderEquation(t.tex);assert.equal(r.error,'',t.name);}
const imageId=crypto.randomUUID(),imageItem={...b.items[0],id:crypto.randomUUID(),type:'image',imageId,text:'Example image',w:400,h:250};assert(model.boardSchema.safeParse({...b,items:[imageItem]}).success);assert(!model.boardSchema.safeParse({...b,items:[{...imageItem,imageId:undefined}]}).success);
const pixel='data:image/png;base64,iVBORw0KGgo=';const imageSvg=out.boardSvg({...b,items:[imageItem]}, {}, {[imageId]:pixel});assert(imageSvg.includes('<image'));assert(imageSvg.includes(pixel));
const bucketRecords=new Map(),bucket={async head(k){return bucketRecords.has(k)?{}:null;},async put(k,bytes,meta){bucketRecords.set(k,{body:bytes,...meta});},async get(k){return bucketRecords.get(k)||null;}};
const imageApi=load('app/api/images/[id]/route.ts',{'../../storage-quota':quotaFixture(bucket,bucketRecords),'cloudflare:workers':{env:{BUCKET:bucket}},'../../../chatgpt-auth':{getChatGPTUser:async()=>user}});
const png=new Uint8Array([137,80,78,71,13,10,26,10,0,0,0,0]);
const imageRequest=(headers={})=>new Request('https://boarder.test/api/images/'+imageId,{method:'PUT',headers:{origin:'https://boarder.test',...headers},body:png});
user=null;assert.equal((await imageApi.GET(imageRequest())).status,401);assert.equal((await imageApi.PUT(imageRequest())).status,401);
user={userId:'alice'};assert.equal((await imageApi.PUT(imageRequest({origin:'https://evil.test'}))).status,403);assert.equal((await imageApi.PUT(new Request('https://boarder.test/api/images/'+imageId,{method:'PUT',body:'<svg onload="alert(1)"/>'}))).status,415);
assert.equal((await imageApi.PUT(imageRequest())).status,200);assert.equal((await imageApi.PUT(imageRequest())).status,200);assert.equal(bucketRecords.size,1);
assert.equal((await imageApi.GET(imageRequest())).headers.get('content-type'),'image/png');
user={userId:'bob'};assert.equal((await imageApi.GET(imageRequest())).status,404);assert.equal((await imageApi.PUT(imageRequest())).status,200);assert.equal(bucketRecords.size,2);
console.log('PASS: continuous scroll extension, long-board compatibility, single full-board image bounds and PDF pagination, enlarged math, every template, embedded images, authenticated owner-isolated immutable image upload and retrieval.');
// Exercise actual editor exit handlers without a browser or a preview server.
const React=require('react'),effects=[];let exits=0,pushes=0,backs=0;
const listeners=new Map(),nav={state:{route:'/'},pushState(state){this.state=state;pushes++;},replaceState(state){this.state=state;},back(){backs++;this.state={route:'/'};listeners.get('popstate')?.();}};
const fakeWindow={innerWidth:1440,addEventListener:(event,fn)=>listeners.set(event,fn),removeEventListener:(event)=>listeners.delete(event)};
const editorImports={'./editor-guard':load('app/editor-guard.tsx'),'react':{...React,useRef:v=>({current:v}),useState:v=>[v,()=>{}],useEffect:f=>effects.push(f)},'./math-preview':{default:()=>null},'./code-editor':{}};
const editorSource=ts.transpileModule(fs.readFileSync('app/block-editor.tsx','utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,jsx:ts.JsxEmit.ReactJSX}}).outputText;
const editorExports={};vm.runInNewContext(editorSource,{exports:editorExports,require:n=>editorImports[n]??({'./fonts':load('app/fonts.ts'),'./block-style':load('app/block-style.ts'),'./writing-controls':{default:()=>null},'./writing-tools':{default:()=>null},'./scientific-calculator':{default:()=>null},'./note-composer':{default:()=>null},'./table-surface':{default:()=>null}}[n]??require(n)),window:fakeWindow,history:nav,location:{href:'https://boarder.test/'},document:{activeElement:{focus(){}},querySelector(){return null;}},setTimeout,requestAnimationFrame:f=>f()});
function findNode(node,test){if(!node||typeof node!=='object')return null;if(test(node))return node;for(const child of [node.props?.children].flat(2)){const found=findNode(child,test);if(found)return found;}return null;}
for(const type of ['code','math']){effects.length=0;const tree=editorExports.default({item:{...b.items[0],type},onChange(){},onDone(){exits++;}}),cleanup=effects[0]();const back=findNode(tree,n=>n.props?.className==='editor-back');assert(back);back.props.onClick();assert.equal(exits,type==='code'?1:2);cleanup();assert(!listeners.has('popstate'));}
effects.length=0;editorExports.default({item:{...b.items[0],type:'code'},onChange(){},onDone(){exits++;}});let cleanup=effects[0]();let prevented=false;listeners.get('keydown')({key:'Escape',preventDefault(){prevented=true;},stopPropagation(){}});assert(prevented);assert.equal(exits,3);cleanup();
effects.length=0;editorExports.default({item:{...b.items[0],type:'math'},onChange(){},onDone(){exits++;}});cleanup=effects[0]();const beforeBacks=backs;cleanup();assert.equal(backs,beforeBacks);assert(!nav.state.boarderEditor);assert.equal(pushes,4);
console.log('PASS: visible Code/Math Back controls, Escape closes and consumes the editor history entry, listeners clean up, switching editors does not trigger an asynchronous back navigation.');

const firstPlaced=interactions.placeBlock({...b,items:[imageItem]},imageItem.x,imageItem.y,400,250);assert(firstPlaced.y>=imageItem.y+imageItem.h);const nextImage={...imageItem,...firstPlaced,id:crypto.randomUUID()};const secondPlaced=interactions.placeBlock({...b,items:[imageItem,nextImage]},imageItem.x,imageItem.y,400,250);assert(secondPlaced.y>firstPlaced.y);console.log('PASS: new images and blocks find clear space instead of stacking on existing content.');

assert(layout.equationSize(20,50,480,18).width<layout.equationSize(20,50,480,36).width);assert(layout.equationSize(20,80,480,36,true).height<=240);

// New controls preserve old backups and enforce canvas bounds.
assert(model.boardSchema.safeParse({...b,font:'serif',controls:{toolbar:false,colors:false,status:true,headers:false,branding:false}}).success);
assert(!model.boardSchema.safeParse({...b,font:'javascript:alert(1)'}).success);
for(const w of [-100,40,900,99999])for(const h of [-50,40,600,999999]){const changed=interactions.resizedItem({...b.items[0],x:1400,y:99000,w:200,h:80},w,h);assert(changed.w>=40&&changed.w<=model.MAX_CANVAS-1400);assert(changed.h>=40&&changed.h<=1000);assert(model.itemSchema.safeParse(changed).success);}
assert.equal(interactions.sizedItem(b.items[0],100).size,72);assert.equal(interactions.sizedItem(b.items[0],1).size,10);
assert(out.boardSvg({...b,font:'serif'}).includes('Georgia, serif'));
const noteSrc=ts.transpileModule(fs.readFileSync('app/note-export.ts','utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText,note={};
vm.runInNewContext(noteSrc,{exports:note,require:n=>n==='./connections'?connections:n==='./shapes'?shapes:n==='./export'?out:n==='./image-store'||n==='./asset-store'||n==='./paint-engine'?{}:require(n),URLSearchParams,Blob,TextEncoder,Date});
const code={...b.items[0],type:'code',language:'Java',text:'a ``` b\n```'},mathItem={...b.items[1],type:'math',text:'\\frac{1}{2}'},simple={...b,items:[code,mathItem]};
const md=note.boardMarkdown(simple);assert(md.includes('````java'));assert(md.includes('$$\n\\frac{1}{2}\n$$'));
const uri=note.obsidianUri(simple,'Arabic vault عدنان');assert(uri.startsWith('obsidian://new?'));const args=new URLSearchParams(uri.split('?')[1]);assert.equal(args.get('vault'),'Arabic vault عدنان');assert.equal(args.get('content'),md);assert(!args.has('overwrite'));assert(!args.has('append'));
assert.equal(note.obsidianUri({...b,items:[imageItem]},'vault'),null);assert.equal(note.obsidianUri(b,'vault'),null);
assert.equal(note.obsidianUri({...simple,items:[{...code,text:'x'.repeat(20000)}]},'vault'),null);
assert(!note.boardNoteHtml(evil).includes('<script>'));assert(note.boardNoteHtml(evil).includes('&lt;script&gt;'));
assert(note.boardMarkdown({...b,items:[imageItem]},{[imageId]:'assets/picture.png'},true).includes('assets/picture.png'));
assert(!note.noteName('../evil: # [name]').includes('/'));
console.log('PASS: backwards-compatible board preferences, bounded touch resize/font controls, chosen font export, safe Notion HTML, fenced code/math Markdown, Unicode Obsidian URI without overwrite, attachment and oversized-note fallback.');

// Geometry, notes and colors must survive validation, sync, resizing and export.
for(const {id,label} of shapes.shapes){
 const item=shapes.shapeAt(b,id,1599,99990,'#d6e8ff');item.text='<script>unsafe</script> & a note';
 assert(model.itemSchema.safeParse(item).success,label);assert(item.x+item.w<=model.MAX_CANVAS);assert(item.y+item.h+60<=100000);
 const bounds=shapes.shapeTextBox(item);assert(bounds.x>=0&&bounds.y>=0&&bounds.x+bounds.w<=item.w&&bounds.y+bounds.h<=item.h);
 const resized=interactions.resizedItem(item,430,350);assert.equal(resized.shape,id);assert.equal(resized.fill,'#d6e8ff');
 const board={...model.newBoard(label),height:100000,items:[item]},backup=JSON.parse(JSON.stringify(board));assert(model.boardSchema.safeParse(backup).success);
 const svg=out.boardSvg(board);assert(svg.includes(shapes.shapePath(id)),label+' geometry missing');assert(svg.includes('#d6e8ff'));assert(svg.includes('clip-path='));assert(!svg.includes('<script>'));assert(svg.includes('&lt;'));
 assert.equal(note.obsidianUri(board,'My vault'),null,label+' layout must use attachment export');
}
assert.equal(shapes.shapes.length,500);assert.equal(new Set(shapes.shapes.map(s=>s.id)).size,500);
for(const patch of [{shape:'not-real'},{fill:'url(javascript:x)'},{outline:'red'},{outlineWidth:99}])assert(!model.itemSchema.safeParse({...shapes.shapeAt(b,'sticky',0,0),...patch}).success);
const colored={...model.newBoard('Synced note'),items:[shapes.shapeAt(b,'sticky',50,60,'#eadcff')]};colored.items[0].text='Keep my color';
user={userId:'alice'};assert.equal((await api.PUT(request(colored))).status,200);const synced=(await (await api.GET()).json()).boards.find(x=>x.id===colored.id);assert.equal(synced.items[0].shape,'sticky');assert.equal(synced.items[0].fill,'#eadcff');assert.equal(synced.items[0].text,'Keep my color');
console.log('PASS: all 500 shapes & symbols, safe text bounds and SVG, color validation, resizing, JSON backup, server sync round-trip and note attachment fallback.');

// Large workspaces retain readable exports, valid graph references and portable notes.
assert.equal(shapes.shapeCategories.length,17);assert.equal(new Set(library.symbolCatalog.map(s=>s.path)).size,480);
const wide={...model.newBoard('Wide'),items:[connections.nodeAt('step',5600,100)]};assert(model.boardSchema.safeParse(wide).success);assert.equal(out.exportPlan(wide,'png720').columns,1);assert.equal(out.exportPlan(wide,'png720').pages,1);assert.equal(out.exportPlan(wide,'png720').logicalWidth,out.contentBounds(wide).w);assert(out.boardSvg(wide).includes('x="5600"'));
assert(interactions.extendForHorizontalScroll(6000,4990,1000,6000,1)>6000);assert.equal(interactions.extendForHorizontalScroll(6000,0,1000,6000,1),6000);
for(const t of templates.workspaceTemplates){const board=templates.workspaceTemplate(t.id);assert(model.boardSchema.safeParse(board).success,t.name);assert.equal(new Set(board.items.map(i=>i.id)).size,board.items.length);const backup=JSON.parse(JSON.stringify(board));assert(model.boardSchema.safeParse(backup).success);if(board.edges?.length){const svg=out.boardSvg(board);assert(svg.includes('marker-end='));assert(svg.includes('<path'));assert(note.boardMarkdown(board).includes('```mermaid'));assert.equal(note.obsidianUri(board,'Vault'),null);const first=board.edges[0],a=board.items.find(i=>i.id===first.from),b=board.items.find(i=>i.id===first.to);assert.notEqual(connections.connectionPath(a,b).d,connections.connectionPath({...a,x:a.x+50},b).d);for(const style of ['curve','straight','step'])assert(!connections.connectionPath(a,b,style).d.includes('NaN'));assert(!model.boardSchema.safeParse({...board,edges:[{...first,to:'missing'}]}).success);assert(!model.boardSchema.safeParse({...board,edges:[first,first]}).success);}}
const maliciousFlow=templates.workspaceTemplate('workflow');maliciousFlow.items[0].title='<script>bad</script>';maliciousFlow.edges[0].label='<script>edge</script>';const safeFlow=out.boardSvg(maliciousFlow);assert(!safeFlow.includes('<script>'));assert(safeFlow.includes('&lt;script&gt;'));assert(!note.boardNoteHtml(maliciousFlow).includes('<script>'));
const {default:NotePreview}=load('app/note-preview.tsx');let changed='';const noteTree=NotePreview({text:'# Heading\n- [ ] Task\n> Quote',onChange:text=>changed=text});const task=noteTree.props.children[1];task.props.children[0].props.onChange();assert.equal(changed,'# Heading\n- [x] Task\n> Quote');
console.log('PASS: 500 unique library entries, 17 categories, horizontal growth and whole-image coverage, all workspace templates, graph validation, connectors following movement, escaped labels and interactive checklist editing.');

assert.equal(connections.readingOrder(templates.workspaceTemplate('workflow'))[0].nodeKind,'trigger');const cyclic=templates.workspaceTemplate('workflow');cyclic.edges.push(connections.newEdge(cyclic.items[2].id,cyclic.items[0].id));assert.equal(new Set(connections.readingOrder(cyclic).map(i=>i.id)).size,cyclic.items.length);

