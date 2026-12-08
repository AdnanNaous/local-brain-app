'use client';
import {useLayoutEffect,useEffect,useRef,useState,memo} from 'react';
import {paintBounds,paintStroke} from './paint-engine';
import {pathOf,type Item} from './model';
function PaintSurface({item,zoom,opacity,zIndex,color,blend,interactive=false,canvasRef}:{item:Item;zoom:number;opacity:number;zIndex:number;color:string;blend?:Item['blendMode'];interactive?:boolean;canvasRef?:(node:HTMLCanvasElement|null)=>void}){
 const canvas=useRef<HTMLCanvasElement|null>(null),b=paintBounds(item),[visible,setVisible]=useState(!!canvasRef);
 useEffect(()=>{if(!canvas.current)return;const observer=new IntersectionObserver(entries=>setVisible(entries[0].isIntersecting),{root:canvas.current.closest('.viewport'),rootMargin:'200px'});observer.observe(canvas.current);return()=>observer.disconnect();},[]);
 useLayoutEffect(()=>{const c=canvas.current;if(!c)return;if(visible)paintStroke(item,c,Math.min(2,devicePixelRatio||1)*zoom,color);else c.width=c.height=1;return()=>{c.width=c.height=1;};},[item,item.points.length,item.points.at(-1)?.join(),zoom,color,visible]);
 return <><canvas width={1} height={1} ref={n=>{canvas.current=n;canvasRef?.(n);}} className="stroke-layer paint-stroke" aria-label="Drawing" data-render-state={visible?'ready':'offscreen'} style={{position:'absolute',left:b.x,top:b.y,width:b.w,height:b.h,zIndex,opacity,mixBlendMode:blend||item.blendMode||'normal',pointerEvents:'none'}}/>{interactive&&<svg className="stroke-layer paint-hit" width={b.w} height={b.h} viewBox={[b.x,b.y,b.w,b.h].join(' ')} style={{left:b.x,top:b.y,zIndex:zIndex+1,pointerEvents:'none'}}><path data-item={item.id} d={pathOf(item.points)} fill="none" stroke="transparent" strokeWidth={Math.max(8,item.size*1.6)} style={{pointerEvents:'stroke'}}/></svg>}</>;
}
export default memo(PaintSurface,(a,b)=>a.item===b.item&&a.zoom===b.zoom&&a.opacity===b.opacity&&a.zIndex===b.zIndex&&a.color===b.color&&a.blend===b.blend&&a.interactive===b.interactive);

