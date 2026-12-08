'use client';
import {useRef,useState} from 'react';
import {createPortal} from 'react-dom';
import type {PointerEvent,MouseEvent} from 'react';
export type ControlDrop=(id:string,label:string,x:number,y:number)=>void;
// A normal tap runs the action. Pulling horizontally detaches it; vertical touch swipes still scroll cards.
export function useControlPull(onDrop?:ControlDrop){
 const drag=useRef<{id:string;label:string;pointer:number;x:number;y:number;moved:boolean}|null>(null),suppress=useRef(false),[ghost,setGhost]=useState<{label:string;x:number;y:number}|null>(null);
 const bind=(id:string,label:string)=>({
  onPointerDown:(e:PointerEvent<HTMLElement>)=>{if(!onDrop||e.button!==0)return;suppress.current=false;drag.current={id,label,pointer:e.pointerId,x:e.clientX,y:e.clientY,moved:false};e.currentTarget.setPointerCapture(e.pointerId);},
  onPointerMove:(e:PointerEvent<HTMLElement>)=>{const d=drag.current;if(!d||d.pointer!==e.pointerId)return;const dx=e.clientX-d.x,dy=e.clientY-d.y;if(!d.moved){if(e.pointerType==='touch'&&Math.abs(dy)>14&&Math.abs(dy)>Math.abs(dx)){drag.current=null;return;}if(Math.hypot(dx,dy)<10)return;d.moved=true;e.currentTarget.setPointerCapture(e.pointerId);}e.preventDefault();setGhost({label:d.label,x:e.clientX,y:e.clientY});},
  onPointerUp:(e:PointerEvent<HTMLElement>)=>{const d=drag.current;drag.current=null;setGhost(null);if(d?.moved){suppress.current=true;e.preventDefault();onDrop?.(d.id,d.label,e.clientX,e.clientY);}},
  onPointerCancel:()=>{drag.current=null;setGhost(null);},
  onClickCapture:(e:MouseEvent<HTMLElement>)=>{if(suppress.current){suppress.current=false;e.preventDefault();e.stopPropagation();}},
 });
 return {bind,ghost:ghost?createPortal(<div className="control-pull-preview" style={{left:ghost.x+12,top:ghost.y+12}} aria-hidden="true">{ghost.label}</div>,document.body):null};
}
