'use client';
import type {ReactNode} from 'react';
import {richDocument,type RichNode} from './rich-document';
export default function RichPreview({document,text,onChange}:{document:string;text:string;onChange?:(doc:string,text:string)=>void}){
 const doc=richDocument({richDoc:document});if(!doc)return null;
 let visited=0,taskIndex=0;
 function check(index:number,value:boolean){const next=JSON.parse(document) as RichNode;let task=0,count=0;const visit=(node:RichNode,depth=0)=>{if(depth>12||++count>4000)return;if(node.type==='taskItem'&&task++===index)node.attrs={...node.attrs,checked:value};node.content?.forEach(child=>visit(child,depth+1));};visit(next);let lineTask=0,fence='';const lines=text.split('\n').map(line=>{const f=line.match(/^\s*(```|~~~)/);if(f){fence=fence?'':f[1];return line;}if(!fence&&/^\s*- \[[ xX]\]/.test(line)&&lineTask++===index)return line.replace(/\[[ xX]\]/,value?'[x]':'[ ]');return line;});onChange?.(JSON.stringify(next),lines.join('\n'));}
 function render(node:RichNode,key:string,depth=0):ReactNode{
  if(depth>12||++visited>4000)return null;
  const taskNumber=node.type==='taskItem'?taskIndex++:-1,children=(node.content||[]).map((child,n)=>render(child,key+'-'+n,depth+1));
  if(node.type==='text'){let value:ReactNode=node.text||'';for(const mark of node.marks||[]){if(mark.type==='bold')value=<strong>{value}</strong>;else if(mark.type==='italic')value=<em>{value}</em>;else if(mark.type==='underline')value=<u>{value}</u>;else if(mark.type==='strike')value=<s>{value}</s>;else if(mark.type==='highlight')value=<mark>{value}</mark>;else if(mark.type==='code')value=<code>{value}</code>;else if(mark.type==='link'&&typeof mark.attrs?.href==='string'&&/^https?:\/\//i.test(mark.attrs.href))value=<a href={mark.attrs.href} target="_blank" rel="noopener noreferrer" onPointerDown={e=>e.stopPropagation()}>{value}</a>;}return <span key={key}>{value}</span>;}
  if(node.type==='paragraph')return <p key={key}>{children.length?children:<br/>}</p>;
  if(node.type==='heading'){const level=Math.max(1,Math.min(3,Number(node.attrs?.level)||1));return <div key={key} className={'note-heading level-'+level}>{children}</div>;}
  if(node.type==='hardBreak')return <br key={key}/>;
  if(node.type==='horizontalRule')return <hr key={key}/>;
  if(node.type==='blockquote')return <blockquote key={key}>{children}</blockquote>;
  if(node.type==='codeBlock')return <pre className="note-fenced-code" key={key}><code>{children}</code></pre>;
  if(node.type==='bulletList')return <ul key={key}>{children}</ul>;
  if(node.type==='orderedList')return <ol key={key} start={Math.max(1,Math.min(100000,Number(node.attrs?.start)||1))}>{children}</ol>;
  if(node.type==='listItem')return <li key={key}>{children}</li>;
  if(node.type==='taskList')return <div className="rich-read-tasks" key={key}>{children}</div>;
  if(node.type==='taskItem'){const checked=!!node.attrs?.checked;return <label className="note-task" key={key} onPointerDown={e=>e.stopPropagation()}><input type="checkbox" checked={checked} disabled={!onChange} onChange={e=>check(taskNumber,e.target.checked)}/><span className={checked?'task-done':''}>{children}</span></label>;}
  if(node.type==='table')return <table className="note-table" key={key}><tbody>{children}</tbody></table>;
  if(node.type==='tableRow')return <tr key={key}>{children}</tr>;
  if(node.type==='tableHeader')return <th key={key}>{children}</th>;
  if(node.type==='tableCell')return <td key={key}>{children}</td>;
  return <div key={key}>{children}</div>;
 }
 return <div className="note-preview rich-read">{doc.content?.map((node,n)=>render(node,String(n)))}</div>;
}
