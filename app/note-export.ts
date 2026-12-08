import type {Board,Item} from './model';
import {boardSvg,download,contentWidth} from './export';
import {imageBlob,blobData} from './image-store';
import {assetBlob} from './asset-store';
import {paintSnapshot} from './paint-engine';
import {workflowMermaid,readingOrder} from './connections';
import {shapes} from './shapes';
export function noteName(title:string){return title.replace(/[\\/:*?"<>|\[\]#^]/g,' ').replace(/[\u0000-\u001f]/g,'').trim().slice(0,100)||'Boarder';}
const ordered=readingOrder;
const fence=(text:string)=>'`'.repeat(Math.max(3,...(text.match(/`+/g)||[]).map(s=>s.length+1)));
export function boardMarkdown(b:Board,assets:Record<string,string>={},snapshot=false){
 const sections=ordered(b).map(i=>{if(i.type==='code'){const f=fence(i.text);return `${f}${i.language==='Plain text'?'':i.language.toLowerCase()}\n${i.text}\n${f}`;}
 if((i.type==='document'||i.type==='file'))return `[${i.text.replace(/[\[\]\n]/g,' ')} · ${i.sheet||'page '+((i.page||0)+1)}](${assets[i.assetId!]||'#'})`;
 if(i.type==='link')return `[${(i.title||'Reference').replace(/[\[\]\n]/g,' ')}](${i.url})`;
 if(i.type==='math')return `$$\n${i.text}\n$$`;
 if(i.type==='image')return assets[i.imageId||'']?`![${i.text.replace(/[\[\]\\\n]/g,' ')}](${assets[i.imageId!]})`:`[Image: ${i.text.replace(/\n/g,' ')} — included in the attachment export]`;
 return (i.title?'## '+i.title.replace(/\n/g,' ')+'\n\n':'')+(i.text||(i.shape?`[${shapes.find(s=>s.id===i.shape)?.label||'Shape'} — included in the board layout]`:''));
 }).filter(Boolean);
 return `# ${b.title.replace(/\n/g,' ')}\n\n${sections.join('\n\n')}\n${b.edges?.length?'\n## Workflow\n\n```mermaid\n'+workflowMermaid(b)+'\n```\n':''}${snapshot?'\n## Board layout\n\n![Original board](assets/board.svg)\n':''}${!snapshot&&b.items.some(i=>i.type==='stroke')?'\n_Drawings are included in the attachment export._\n':''}`;
}
const esc=(s:string)=>s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]!));
export function boardNoteHtml(b:Board){return `<h1>${esc(b.title)}</h1>`+ordered(b).map(i=>i.type==='code'?`<pre><code>${esc(i.text)}</code></pre>`:i.type==='math'?`<p>$$${esc(i.text)}$$</p>`:i.type==='image'?`<p>[Image: ${esc(i.text)} — use the attachment export]</p>`:`${i.title?'<h2>'+esc(i.title)+'</h2>':''}<p dir="auto">${esc(i.text).replace(/\n/g,'<br>')}</p>`).join('');}
export function obsidianUri(b:Board,vault:string){const content=boardMarkdown(b);if(content.length>16000||b.edges?.length||b.items.some(i=>(i.type==='document'||i.type==='file')||i.type==='image'||i.type==='stroke'||!!i.shape))return null;const params=new URLSearchParams({vault:vault.trim(),name:noteName(b.title)+' '+Date.now().toString(36),content});return 'obsidian://new?'+params.toString();}
export async function copyForNotion(b:Board){if(!navigator.clipboard)throw new Error('Clipboard unavailable. Download Markdown instead.');const text=boardMarkdown(b);if(typeof ClipboardItem!=='undefined'&&navigator.clipboard.write){try{await navigator.clipboard.write([new ClipboardItem({'text/plain':new Blob([text],{type:'text/plain'}),'text/html':new Blob([boardNoteHtml(b)],{type:'text/html'})})]);return;}catch{ /* Older mobile browsers can still copy plain Markdown. */ }}await navigator.clipboard.writeText(text);}
export async function downloadNote(b:Board,owner?:string){
 const name=noteName(b.title);if(!b.edges?.length&&!b.items.some(i=>(i.type==='document'||i.type==='file')||i.type==='image'||i.type==='stroke'||!!i.shape)){download(new Blob([boardMarkdown(b)],{type:'text/markdown;charset=utf-8'}),name+'.md');return;}
 if(b.items.some(i=>(i.type==='document'||i.type==='file'))){const {ZipWriter,BlobWriter,BlobReader,TextReader,configure}=await import('@zip.js/zip.js');configure({useWebWorkers:false,useCompressionStream:true,wasmURI:'/vendor/zip-module.wasm'});const zip=new ZipWriter(new BlobWriter('application/zip')),assets:Record<string,string>={};let bytes=0;try{for(const i of b.items){const id=i.assetId||i.imageId;if(!id||assets[id])continue;const blob=i.assetId?await assetBlob(id,owner):await imageBlob(id,owner);bytes+=blob.size;if(bytes>200*1024*1024)throw new Error('Attachment export exceeds 200 MB. Export a smaller workspace.');const path='assets/'+id+'.'+(i.format||'png');assets[id]=path;await zip.add(path,new BlobReader(blob),{level:0});}await zip.add(name+'.md',new TextReader(boardMarkdown(b,assets)));await zip.add('README.txt',new TextReader('Extract into your Obsidian vault. For Notion, import Markdown and attach original files from assets. Annotations remain editable in the complete Local Brain backup; use annotated PDF export for a visual copy.'));download(await zip.close(),name+'.notes.zip');return;}catch(e){await zip.close().catch(()=>{});throw e;}}
 const files:Record<string,Uint8Array>={},assets:Record<string,string>={},images:Record<string,string>={};
 for(const i of b.items)if(i.paintVersion===2)images[i.id]=paintSnapshot({...i,color:i.color==='#252925'?(b.theme==='black'?'#ffffff':'#000000'):i.color}).url;
 for(const i of b.items){if(i.type!=='image'||!i.imageId||assets[i.imageId])continue;const blob=await imageBlob(i.imageId,owner),ext=blob.type==='image/webp'?'webp':blob.type==='image/jpeg'?'jpg':'png',path='assets/'+i.imageId+'.'+ext;files[path]=new Uint8Array(await blob.arrayBuffer());assets[i.imageId]=path;images[i.imageId]=await blobData(blob);}
 const equations:Record<string,{svg:string;width:number;height:number;error:string}>={};if(b.items.some(i=>i.type==='math')){const {renderEquation}=await import('./math-engine');for(const i of b.items.filter(i=>i.type==='math')){equations[i.id]=renderEquation(i.text);if(equations[i.id].error)throw new Error('Fix equation syntax before exporting attachments.');}}
 if(b.edges?.length)files['assets/workflow.mmd']=new TextEncoder().encode(workflowMermaid(b));
 files[name+'.md']=new TextEncoder().encode(boardMarkdown(b,assets,true));files['assets/board.svg']=new TextEncoder().encode(boardSvg({...b,width:contentWidth(b)},equations,images));
 files['README.txt']=new TextEncoder().encode('Obsidian: extract this ZIP into your vault, keeping the assets folder beside the Markdown note. Notion desktop/web: import the Markdown note; upload images from assets if the importer does not attach them. The SVG preserves the board layout, drawings and colored shapes.');
 const {zipSync}=await import('fflate');download(new Blob([zipSync(files) as BlobPart],{type:'application/zip'}),name+'.notes.zip');
}
