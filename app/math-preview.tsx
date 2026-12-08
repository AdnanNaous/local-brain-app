'use client';
import {useEffect,useRef,useState} from 'react';
import {equationSize} from './math-layout';
export default function MathPreview({value,large=false,size=36}:{value:string;large?:boolean;size?:number}){
 const host=useRef<HTMLDivElement>(null),[available,setAvailable]=useState(400),[result,setResult]=useState({svg:'',width:0,height:0,error:''});
 useEffect(()=>{if(!host.current)return;const node=host.current;const measure=()=>setAvailable(node.clientWidth);measure();const r=new ResizeObserver(measure);r.observe(node);return()=>r.disconnect();},[]);
 useEffect(()=>{let active=true;const timer=setTimeout(()=>{import('./math-engine').then(m=>{if(active)setResult(m.renderEquation(value));}).catch(()=>{if(active)setResult({svg:'',width:0,height:0,error:'Equation preview unavailable.'});});},120);return()=>{active=false;clearTimeout(timer);};},[value]);
 const dimensions=equationSize(result.width,result.height,available,size,large),svg=result.svg.replace(/width="[^"]*"/,`width="${dimensions.width}"`).replace(/height="[^"]*"/,`height="${dimensions.height}"`);
 return <div ref={host} className={'equation-preview '+(large?'large':'')} aria-label={'Equation: '+value}>{result.error?<span className="equation-error" role="status">{result.error}</span>:svg?<div dangerouslySetInnerHTML={{__html:svg}}/>:<span className="muted">{value?'Rendering equation…':'Your equation appears here.'}</span>}</div>;
}
