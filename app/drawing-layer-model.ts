import type {Board,Item} from './model';
export const defaultDrawLayer:NonNullable<Board['drawLayers']>[number]={id:'ink',name:'Ink'};
export function drawLayer(b:Board,i:Item){return b.drawLayers?.find(l=>l.id===(i.drawLayerId||'ink'));}
export function strokeOrder(b:Board){const rank=new Map((b.drawLayers||[defaultDrawLayer]).map((l,n)=>[l.id,n]));return b.items.filter(i=>i.type==='stroke').sort((a,c)=>(rank.get(a.drawLayerId||'ink')??0)-(rank.get(c.drawLayerId||'ink')??0));}
export type RenderBoard=Board&{renderLayers?:NonNullable<Board['drawLayers']>};
export function visibleDrawing(b:Board):RenderBoard{const items=[...b.items.filter(i=>i.type!=='stroke'),...strokeOrder(b)];return {...b,renderLayers:b.drawLayers||(b as RenderBoard).renderLayers||[defaultDrawLayer],drawLayers:undefined,items:items.map(i=>{const l=i.type==='stroke'?drawLayer(b,i):undefined;return l?{...i,hidden:i.hidden||l.hidden,locked:i.locked||l.locked}:i;})};}
