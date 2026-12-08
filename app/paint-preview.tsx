'use client';
import {memo,useRef,useLayoutEffect} from 'react';
import type {BrushPreset} from './brush-library';
import type {Item} from './model';
import {inkPath} from './ink-engine';
import {paintStroke} from './paint-engine';
function Preview({brush,dark=false}:{brush:BrushPreset;dark?:boolean}){
 const canvas=useRef<HTMLCanvasElement>(null),item:Item={id:'preview-'+brush.id,type:'stroke',x:0,y:0,w:120,h:24,text:'',points:Array.from({length:42},(_,n)=>[6+n*2.6,12+Math.sin(n/8)*5,.2+n/55] as [number,number,number]),size:Math.max(4,Math.min(14,brush.width)),color:dark?'#ffffff':'#000000',highlight:!!brush.highlight,language:'text',smooth:true,pressure:true,brushSettings:brush.settings};
 const paint=brush.settings&&brush.settings.tip!=='ink';useLayoutEffect(()=>{if(paint&&canvas.current)paintStroke(item,canvas.current,1.5);},[brush,dark]);if(paint)return <canvas ref={canvas} className="brush-paint-preview" aria-hidden="true" style={{width:'100%',height:42,objectFit:'contain',opacity:brush.opacity}}/>;
 return <svg viewBox="0 0 120 24" aria-hidden="true"><path d={brush.settings?inkPath(item):'M6 18Q35 0 62 13T114 8'} fill={brush.settings?'currentColor':'none'} stroke={brush.settings?'none':'currentColor'} strokeWidth={Math.min(14,brush.width)} opacity={brush.opacity} strokeLinecap={brush.cap} strokeDasharray={brush.dash}/></svg>;
}
export default memo(Preview);
