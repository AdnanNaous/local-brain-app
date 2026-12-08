'use client';
import {useEffect,useRef,useState} from 'react';
import {Eye,Brush,Wrench,Hand,GripHorizontal,Pin,PinOff,Undo2,Redo2} from 'lucide-react';
import type {Tool} from './model';
import {quickName,type QuickTool} from './tool-access';

export default function FocusControls(p:{tool:Tool;brush:string;pinned:QuickTool[];onRun:(id:QuickTool)=>void;onRestore:()=>void;onBrushes:()=>void;onMenu:()=>void;onDraw:()=>void;onPan:()=>void;onUndo:()=>void;onRedo:()=>void;canUndo:boolean;canRedo:boolean}){
 const [position,setPosition]=useState<{x:number;y:number}|null>(null),[fixed,setFixed]=useState(false),box=useRef<HTMLElement>(null),drag=useRef<{id:number;x:number;y:number;left:number;top:number}|null>(null);
 useEffect(()=>{const resize=()=>setPosition(v=>v?{x:Math.max(8,Math.min(innerWidth-(box.current?.offsetWidth||260)-8,v.x)),y:Math.max(8,Math.min(innerHeight-(box.current?.offsetHeight||60)-8,v.y))}:null);window.addEventListener('resize',resize);return()=>window.removeEventListener('resize',resize);},[]);
 return <aside ref={box} className="focus-controls" aria-label="Focus tools" style={position?{left:position.x,top:position.y,bottom:'auto',right:'auto'}:undefined}>
  <div className="focus-control-row">
   <span role="button" tabIndex={0} aria-label="Move focus tools" title={fixed?'Unpin to move':'Drag to move'} onPointerDown={e=>{if(fixed)return;const r=box.current!.getBoundingClientRect();drag.current={id:e.pointerId,x:e.clientX,y:e.clientY,left:r.left,top:r.top};e.currentTarget.setPointerCapture(e.pointerId);e.preventDefault();}} onPointerMove={e=>{const d=drag.current;if(!d||d.id!==e.pointerId)return;setPosition({x:Math.max(8,Math.min(innerWidth-box.current!.offsetWidth-8,d.left+e.clientX-d.x)),y:Math.max(8,Math.min(innerHeight-box.current!.offsetHeight-8,d.top+e.clientY-d.y))});}} onPointerUp={()=>{drag.current=null;}} onPointerCancel={()=>{drag.current=null;}}><GripHorizontal size={17}/></span>
   <button aria-label="Show controls" onClick={p.onRestore}><Eye size={18}/></button>
   <button aria-label="Focus drawing" title={p.brush} aria-pressed={p.tool==='pen'||p.tool==='highlight'} onClick={p.onDraw}><Brush size={18}/></button>
   <button aria-label="Focus pan" aria-pressed={p.tool==='hand'} onClick={p.onPan}><Hand size={18}/></button>
   <button aria-label="Focus brushes" onClick={p.onBrushes}>Brushes</button>
   <button aria-label="Focus toolbox" onClick={p.onMenu}><Wrench size={18}/><span>Tools</span></button>
   <button aria-label={fixed?'Unpin focus tools':'Pin focus tools'} aria-pressed={fixed} onClick={()=>setFixed(!fixed)}>{fixed?<PinOff size={16}/>:<Pin size={16}/>}</button>
  </div>
  <details><summary>Pinned shortcuts</summary><div className="focus-shortcuts">{p.pinned.map(id=><button key={id} onClick={()=>p.onRun(id)}>{quickName(id)}</button>)}<button aria-label="Focus undo" disabled={!p.canUndo} onClick={p.onUndo}><Undo2 size={17}/></button><button aria-label="Focus redo" disabled={!p.canRedo} onClick={p.onRedo}><Redo2 size={17}/></button></div></details>
 </aside>;
}
