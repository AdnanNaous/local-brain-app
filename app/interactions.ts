import type {Board,Item} from './model';
import {uid,MAX_CANVAS} from './model';
export function blockAt(board:Board,type:'text'|'code'|'math',x:number,y:number,color:string):Item{
 const w=type==='code'?500:type==='math'?520:480,h=type==='code'?190:type==='math'?180:110;
 return {id:uid(),type,surface:'canvas',x:Math.max(0,Math.min(MAX_CANVAS-w,x)),y:Math.max(0,Math.min(100000-h-60,y)),w,h,text:'',color,size:type==='code'?16:type==='math'?36:30,points:[],highlight:false,language:type==='code'?'Java':type==='math'?'LaTeX':'text'};
}
export function isTap(distance:number,canceled=false){return !canceled&&distance<6;}

export function canvasDimensions(width:number,height:number,zoom:number,boardHeight:number,logicalWidth=1600){return {zoom:Math.max(.01,Math.min(4,width/logicalWidth)),height:Math.min(100000,Math.max(boardHeight,Math.ceil(height/Math.max(.01,zoom))))};}

export function navigationExtent(board:Board,clientWidth:number,clientHeight:number){
 let width=Math.max(320,clientWidth+64),height=Math.max(480,clientHeight+64);
 for(const i of board.items.filter(i=>i.surface!=='notes')){
  if(i.type==='stroke'){for(const p of i.points){width=Math.max(width,p[0]+i.size+48);height=Math.max(height,p[1]+i.size+48);}continue;}
  const rows=i.text.split('\n').reduce((n,line)=>n+Math.max(1,Math.ceil(line.length/Math.max(1,Math.floor(i.w/(i.size*.61))))),0);
  width=Math.max(width,i.x+i.w+48);height=Math.max(height,i.y+Math.max(i.h,['text','code'].includes(i.type)?rows*i.size*1.5+80:i.h)+48);
 }
 return {width:Math.min(MAX_CANVAS,Math.ceil(width)),height:Math.min(MAX_CANVAS,Math.ceil(height))};
}

export const growthStep=(client:number,zoom:number)=>Math.max(48,Math.min(96,Math.ceil(client/Math.max(.01,zoom)*.06)));
export function extendForScroll(height:number,top:number,clientHeight:number,scrollHeight:number,zoom:number){return top>0&&scrollHeight-top-clientHeight<24?Math.min(100000,Math.max(height,Math.ceil(clientHeight/zoom))+growthStep(clientHeight,zoom)):height;}
export function placeBlock(board:Board,x:number,y:number,w:number,h:number){
 x=Math.max(0,Math.min(MAX_CANVAS-w,x));y=Math.max(0,y);
 const bottom=(i:Item)=>i.y+Math.max(i.h,i.type==='image'?i.h:40+i.text.split('\n').reduce((n,line)=>n+Math.max(1,Math.ceil(line.length/Math.max(1,Math.floor((i.w-40)/(i.size*.61))))),0)*i.size*1.5);
 for(let attempt=0;attempt<=board.items.length;attempt++){
  const overlaps=board.items.filter(i=>i.type!=='stroke'&&i.x<x+w+20&&i.x+i.w+20>x&&i.y<y+h+20&&bottom(i)+20>y);
  if(!overlaps.length){if(y+h+60>100000)throw new Error('This board is full. Start another board.');return {x,y};}
  y=Math.max(...overlaps.map(bottom))+30;
 }
 throw new Error('Scroll to a clear area and try again.');
}

export function resizedItem(item:Item,w:number,h:number):Item {
 const calculator=item.type==='utility'&&item.utility==='calculator';
 return {...item,w:Math.round(Math.max(calculator?120:item.type==='utility'?100:40,Math.min(MAX_CANVAS-item.x,w))),h:Math.round(Math.max(calculator?160:item.type==='utility'?120:40,Math.min(100000-item.y,h)))};
}
export function sizedItem(item:Item,size:number):Item {return {...item,size:Math.max(10,Math.min(72,Math.round(size)))};}

export function extendForHorizontalScroll(width:number,left:number,clientWidth:number,scrollWidth:number,zoom:number){return left>0&&scrollWidth-left-clientWidth<24?Math.min(MAX_CANVAS,Math.max(width,Math.ceil(clientWidth/zoom))+growthStep(clientWidth,zoom)):width;}
