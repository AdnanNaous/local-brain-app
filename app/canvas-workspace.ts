import {uid,MAX_CANVAS,canvasWidth,type Board,type Item} from './model';
import {convertFormat} from './board-formats';
import {newEdge,nodeAt} from './connections';
export type CanvasLayout='freeform'|'document'|'worksheet'|'flow';
/** Convert retained notebook pages without dropping IDs, originals, or relationships. */
export function unifiedCanvas(board:Board):Board{
 const pages=board.items.filter(i=>i.surface==='notes');if(!pages.length)return board;
 const others=board.items.filter(i=>i.surface!=='notes');const bottom=Math.max(80,...others.map(i=>i.y+i.h+48));
 let x=80,y=bottom,columnWidth=720;const converted=new Map<string,Item>();
 for(const i of pages){const w=i.type==='text'?Math.min(720,i.w):i.w,h=i.type==='text'?Math.min(4000,Math.max(160,i.h,100+i.text.split('\n').length*i.size*1.6)):i.h;if(y+h+48>MAX_CANVAS){x+=columnWidth+80;y=80;columnWidth=720;}if(x+w>MAX_CANVAS)throw Error('These pages exceed the canvas space limit. Export or split this workspace.');converted.set(i.id,{...i,surface:'canvas',notePageId:undefined,x,y,w,h,kind:i.type==='text'?'note':i.kind});y+=h+48;columnWidth=Math.max(columnWidth,w);}
 const items=board.items.map(i=>converted.get(i.id)||i);
 return {...board,items,width:Math.min(MAX_CANVAS,Math.max(canvasWidth(board),...items.map(i=>i.x+i.w+48))),height:Math.min(MAX_CANVAS,Math.max(board.height,...items.map(i=>i.y+i.h+48)))};
}
export function canvasLayout(board:Board):CanvasLayout{return board.layoutMode||(['word','a3','a5','letter','legal'].includes(board.boardFormat||'')?'document':board.boardFormat==='sheet'?'worksheet':'freeform');}
export function arrangeCanvas(input:Board,mode:CanvasLayout):Board{
 let b=unifiedCanvas(input);if(mode==='freeform')return {...b,layoutMode:mode,boardFormat:'canvas',frames:[],grid:'dots'};
 if(mode==='worksheet'){b=convertFormat(b,'sheet');return {...b,layoutMode:mode,grid:'blank'};}
 if(mode==='flow'){
  const objects=b.items.filter(i=>i.type!=='stroke');let items=b.items;
  if(!objects.length){items=[nodeAt('trigger',80,100),nodeAt('step',500,100),nodeAt('output',920,100)];}
  else items=b.items.map(i=>i.type==='stroke'||i.locked?i:{...i,x:80+(objects.indexOf(i)%Math.max(4,Math.ceil(objects.length/250)))*420,y:100+Math.floor(objects.indexOf(i)/Math.max(4,Math.ceil(objects.length/250)))*320,...(i.type==='text'?{kind:'node' as const,nodeKind:i.nodeKind||'step' as const,title:i.title||i.text.split('\n')[0].replace(/^#+ /,'').slice(0,80)||'Step',w:320,h:190}: {})});
  const nodes=items.filter(i=>i.type!=='stroke'),edges=b.edges?.length?b.edges:nodes.slice(1).map((i,n)=>newEdge(nodes[n].id,i.id));return {...b,layoutMode:mode,boardFormat:'canvas',grid:'dots',frames:[],items,edges,width:Math.min(MAX_CANVAS,Math.max(canvasWidth(b),...nodes.map(i=>i.x+i.w+80))),height:Math.min(MAX_CANVAS,Math.max(b.height,...nodes.map(i=>i.y+i.h+80)))};
 }
 const framed=convertFormat(b,'word'),frame=framed.frames![0];let y=frame.y+60;
 const items=b.items.map(i=>{if(i.type==='stroke'||i.locked)return i;const scale=Math.min(1,(frame.w-80)/i.w),height=i.type==='text'?Math.max(i.h,Math.min(900,100+i.text.split('\n').length*i.size*1.7)):i.h*scale;const next={...i,x:frame.x+40,y,w:Math.min(i.w,frame.w-80),h:height};y+=height+24;return next;});
 if(y+1500>MAX_CANVAS)throw Error('This content is too long for one document canvas. Keep freeform or split it into canvases.');
 const count=Math.min(85,Math.max(1,Math.ceil((y-80)/frame.h))),frames=Array.from({length:count},(_,n)=>({...frame,id:n?uid():frame.id,name:'Page '+(n+1),y:80+n*(frame.h+60)}));
 return {...framed,layoutMode:mode,grid:'blank',items,frames,height:Math.max(framed.height,y+60,frames.at(-1)!.y+frame.h+80)};
}
