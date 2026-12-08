import {contrastColor} from './block-style';
import {uid,type Item,type Board,shapeIds} from './model';
import {symbolCatalog} from './shape-library';
export type ShapeName=typeof shapeIds[number];
export const shapeColors=['#fff0a8','#ffd6df','#eadcff','#d6e8ff','#d4f0df','#ffe0be','#ffffff','#343943'];
const coreShapes:{id:ShapeName;label:string}[]=[
 {id:'sticky',label:'Sticky note'},{id:'rectangle',label:'Rectangle'},{id:'rounded',label:'Rounded rectangle'},{id:'circle',label:'Circle'},{id:'ellipse',label:'Ellipse'},
 {id:'diamond',label:'Diamond'},{id:'triangle',label:'Triangle'},{id:'pentagon',label:'Pentagon'},{id:'hexagon',label:'Hexagon'},{id:'octagon',label:'Octagon'},
 {id:'star',label:'Star'},{id:'heart',label:'Heart'},{id:'cloud',label:'Cloud'},{id:'speech',label:'Speech bubble'},{id:'capsule',label:'Capsule'},
 {id:'parallelogram',label:'Parallelogram'},{id:'trapezoid',label:'Trapezoid'},{id:'arrow-right',label:'Right arrow'},{id:'arrow-left',label:'Left arrow'},{id:'chevron',label:'Chevron'}];
const paths:Record<string,string>={
 sticky:'M2 2H98V80L80 98H2Z',rectangle:'M2 2H98V98H2Z',rounded:'M14 2H86Q98 2 98 14V86Q98 98 86 98H14Q2 98 2 86V14Q2 2 14 2Z',
 circle:'M98 50A48 48 0 1 1 2 50A48 48 0 1 1 98 50Z',ellipse:'M98 50A48 48 0 1 1 2 50A48 48 0 1 1 98 50Z',
 diamond:'M50 2L98 50L50 98L2 50Z',triangle:'M50 2L98 98H2Z',pentagon:'M50 2L98 38L80 98H20L2 38Z',hexagon:'M25 2H75L98 50L75 98H25L2 50Z',octagon:'M30 2H70L98 30V70L70 98H30L2 70V30Z',
 star:'M50 2L64 34L98 38L73 61L80 96L50 79L20 96L27 61L2 38L36 34Z',heart:'M50 96C35 82 2 60 2 30C2 2 34 -5 50 20C66 -5 98 2 98 30C98 60 65 82 50 96Z',
 cloud:'M23 84C-3 84 -4 43 20 40C13 9 51 1 62 24C85 7 103 32 91 50C110 66 93 87 77 84Z',speech:'M14 2H86Q98 2 98 14V66Q98 78 86 78H40L18 98V78H14Q2 78 2 66V14Q2 2 14 2Z',
 capsule:'M28 2H72C106 2 106 98 72 98H28C-6 98 -6 2 28 2Z',parallelogram:'M22 2H98L78 98H2Z',trapezoid:'M24 2H76L98 98H2Z',
 'arrow-right':'M2 28H60V2L98 50L60 98V72H2Z','arrow-left':'M98 28H40V2L2 50L40 98V72H98Z',chevron:'M2 2H58L98 50L58 98H2L42 50Z'};
export const shapes=[...coreShapes.map(s=>({...s,category:'Notes & geometry'})),...symbolCatalog];
export const shapeCategories=['Notes & geometry',...new Set(symbolCatalog.map(s=>s.category))];
const symbolPaths=new Map<string,string>(symbolCatalog.map(s=>[s.id,s.path]));
export const isSymbol=(shape:ShapeName)=>shape.startsWith('symbol-');
export function shapePath(shape:ShapeName){return paths[shape]||symbolPaths.get(shape)||'';}
// Shared text bounds keep the board and vector exports consistent.
export function shapeTextBox(item:Pick<Item,'shape'|'w'|'h'|'title'>){
 const s=item.shape;if(s&&isSymbol(s))return {x:item.w*.1,y:item.h*.76,w:item.w*.8,h:item.h*.18};let box=[.09,.09,.82,.82];
 if(s==='sticky')box=[.09,.09,.82,.7];
 if(s==='circle'||s==='ellipse')box=[.2,.2,.6,.6];
 if(s==='diamond'||s==='star')box=[.3,.3,.4,.4];
 if(s==='triangle')box=[.32,.55,.36,.3];
 if(s==='heart')box=[.24,.3,.52,.35];
 if(s==='cloud')box=[.25,.4,.5,.3];
 if(s==='speech')box=[.1,.1,.8,.6];
 if(s==='pentagon')box=[.22,.3,.56,.52];
 if(s==='hexagon'||s==='octagon'||s==='capsule'||s==='parallelogram'||s==='trapezoid')box=[.25,.18,.5,.64];
 if(s==='arrow-right')box=[.08,.35,.49,.3];
 if(s==='arrow-left')box=[.43,.35,.49,.3];
 if(s==='chevron')box=[.47,.3,.22,.4];
 const top=item.title?Math.min(42,box[3]*item.h*.35):0;return {x:box[0]*item.w,y:box[1]*item.h+top,w:box[2]*item.w,h:box[3]*item.h-top};
}
export function shapeAt(board:Board,shape:ShapeName,x:number,y:number,fill=shapeColors[0]):Item{
 const square=['sticky','circle','diamond','triangle','pentagon','hexagon','octagon','star','heart'].includes(shape),w=isSymbol(shape)?240:square?300:380,h=isSymbol(shape)?280:square?300:240;
 return {id:uid(),type:'text',shape,fill,outline:'#697968',outlineWidth:shape==='sticky'?0:2,x:Math.max(0,Math.min(100000-w,x)),y:Math.max(0,Math.min(100000-h-60,y)),w,h,text:'',color:contrastColor(fill),size:24,points:[],highlight:false,language:'text'};
}
