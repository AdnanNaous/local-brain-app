import {uid,type Board,type Item,type Edge} from './model';
export function connectionPath(from:Item,to:Item,style:Edge['style']='curve'){
 const horizontal=style==='curve'||Math.abs(to.x-from.x)>=Math.abs(to.y-from.y),forward=horizontal?to.x>=from.x:to.y>=from.y;
 const a=horizontal?{x:from.x+(forward?from.w:0),y:from.y+from.h/2}:{x:from.x+from.w/2,y:from.y+(forward?from.h:0)},b=horizontal?{x:to.x+(forward?0:to.w),y:to.y+to.h/2}:{x:to.x+to.w/2,y:to.y+(forward?0:to.h)};
 const bend=Math.max(60,(horizontal?Math.abs(b.x-a.x):Math.abs(b.y-a.y))*.5),sign=forward?1:-1;
 const d=style==='straight'?`M${a.x} ${a.y}L${b.x} ${b.y}`:style==='step'?horizontal?`M${a.x} ${a.y}H${(a.x+b.x)/2}V${b.y}H${b.x}`:`M${a.x} ${a.y}V${(a.y+b.y)/2}H${b.x}V${b.y}`:horizontal?`M${a.x} ${a.y}C${a.x+sign*bend} ${a.y},${b.x-sign*bend} ${b.y},${b.x} ${b.y}`:`M${a.x} ${a.y}C${a.x} ${a.y+sign*bend},${b.x} ${b.y-sign*bend},${b.x} ${b.y}`;
 return {d,a,b,label:{x:(a.x+b.x)/2,y:(a.y+b.y)/2}};
}
export function newEdge(from:string,to:string):Edge{return {id:uid(),from,to,label:'',color:'#252925',style:'curve',dashed:false,arrow:true};}
export function nodeAt(kind:NonNullable<Item['nodeKind']>,x:number,y:number):Item{
 const titles={trigger:'Start',step:'Step',condition:'Decision',output:'Result'},fills={trigger:'#ffffff',step:'#ffffff',condition:'#ffffff',output:'#ffffff'};
 return {id:uid(),type:'text',kind:'node',nodeKind:kind,title:titles[kind],shape:'rounded',fill:fills[kind],outline:'#252925',outlineWidth:1,x,y,w:320,h:190,text:'Describe this step.',color:'#252925',size:18,points:[],highlight:false,language:'text'};
}
export function workflowMermaid(board:Board){const nodes=board.items.filter(i=>i.type!=='stroke'),ids=new Map(nodes.map((i,n)=>[i.id,'N'+n]));const safe=(s:string)=>s.replace(/["<>\\\n]/g,' ').slice(0,160);return 'flowchart LR\n'+nodes.map(i=>`  ${ids.get(i.id)}["${safe(i.title||i.text||i.shape||i.type)}"]`).join('\n')+'\n'+(board.edges||[]).filter(e=>ids.has(e.from)&&ids.has(e.to)).map(e=>`  ${ids.get(e.from)} -->${e.label?'|'+safe(e.label).replace(/\|/g,' ')+'|':''} ${ids.get(e.to)}`).join('\n');}
export function readingOrder(board:Board){
 const items=board.items.filter(i=>i.type!=='stroke').slice().sort((a,b)=>a.y-b.y||a.x-b.x);
 if(!board.edges?.length)return items;
 const byId = new Map(items.map(item => [item.id, item]));
 const incoming = new Map(items.map(item => [item.id, 0]));
 const outgoing = new Map<string, string[]>();
 for (const edge of board.edges) {
  if (!byId.has(edge.from) || !byId.has(edge.to)) continue;
  incoming.set(edge.to, incoming.get(edge.to)! + 1);
  const neighbors = outgoing.get(edge.from) ?? [];
  neighbors.push(edge.to);
  outgoing.set(edge.from, neighbors);
 }
 const ordered = items.filter(item => incoming.get(item.id) === 0);
 for (const item of ordered) {
  for (const id of outgoing.get(item.id) ?? []) {
   const remaining = incoming.get(id)! - 1;
   incoming.set(id, remaining);
   if (remaining === 0) ordered.push(byId.get(id)!);
  }
 }
 const visited = new Set(ordered.map(item => item.id));
 return [...ordered, ...items.filter(item => !visited.has(item.id))];
}
