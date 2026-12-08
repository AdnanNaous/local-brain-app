import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {createRequire} from 'node:module';
import ts from 'typescript';
const require=createRequire(import.meta.url);
function load(file,imports={}){const exports={};vm.runInNewContext(ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText,{exports,require:n=>imports[n]??(n.startsWith('.')&&['.ts','.tsx'].some(ext=>fs.existsSync(new URL('../'+file.split('/').slice(0,-1).join('/')+'/'+n+ext,import.meta.url)))?load(['.ts','.tsx'].map(ext=>file.split('/').slice(0,-1).join('/')+'/'+n+ext).find(path=>fs.existsSync(path)),imports):require(n)),crypto:globalThis.crypto});return exports;}
const presets=load('app/brush-library.ts'),geometry=load('app/canvas-geometry.ts'),catalog=load('app/shape-library.ts'),model=load('app/model.ts',{'./shape-library':catalog});
const shapes=load('app/shapes.ts',{'./model':model,'./shape-library':catalog}),connections=load('app/connections.ts',{'./model':model});
const out=load('app/export.ts',{'./brush-library':presets,'./model':model,'./shapes':shapes,'./connections':connections,'./image-store':{},'./math-layout':load('app/math-layout.ts')});
assert.equal(presets.brushes.length,100);assert.equal(new Set(presets.brushes.map(b=>b.id)).size,100);assert.equal(new Set(presets.brushes.map(b=>b.family)).size,10);
const base=model.exampleBoard().items[4];
for(const preset of presets.brushes){const stroke={...base,brush:preset.id,size:preset.width,opacity:preset.opacity};assert(model.itemSchema.safeParse(stroke).success);const svg=out.boardSvg({...model.newBoard(),items:[stroke]});assert(svg.includes(`stroke-linecap="${preset.cap}"`));if(preset.dash)assert(svg.includes(`stroke-dasharray="${preset.dash}"`));}
const text={...model.exampleBoard().items[0],text:'Visible text',id:'text'},ink={...base,id:'ink',hidden:true};let board={...model.newBoard(),items:[text,ink]};assert(!out.boardSvg(board).includes('stroke-linecap="round"'));ink.hidden=false;assert(out.boardSvg(board).indexOf('Visible text')<out.boardSvg(board).lastIndexOf('<path d="M'));board.items.reverse();assert(out.boardSvg(board).indexOf('<path d="M')<out.boardSvg(board).indexOf('Visible text'));
board.items=[{...text,hidden:true},{...ink,parentId:'text'}];assert(!out.boardSvg(board).includes('Visible text'));assert(!out.boardSvg(board).includes('stroke-linecap="round"'));assert(model.boardSchema.safeParse(board).success);
assert.equal(geometry.clampZoom(.01),.01);assert.equal(geometry.clampZoom(20),4);assert.equal(geometry.zoomAnchor(300,600,.5,1),600);assert.equal(geometry.zoomAnchor(300,600,.5,1,40),560);assert.equal(geometry.zoomAnchor(0,0,1,.1,50),0);
const bounds=geometry.inkBounds([[10,20],[30,40]],6);assert.equal(bounds.x,3);assert.equal(bounds.y,13);assert.equal(bounds.w,34);assert.equal(bounds.h,34);
assert.equal(model.newBoard().theme,'white');assert(model.boardSchema.safeParse({...model.newBoard(),theme:'paper'}).success);assert(out.boardSvg({...model.newBoard(),theme:'black'}).includes('fill="#000000"'));assert(out.boardSvg({...model.newBoard(),theme:'paper'}).includes('fill="#ffffff"'));
console.log('PASS: 100 valid brush presets in 10 families, real cap/dash exports; hidden parent/child omission; object order controls exported stacking; anchored zoom, bounds and clamps; pure themes and legacy paper compatibility.');
