import {richPlainText} from './rich-document';
import {paintBounds,paintSnapshot} from './paint-engine';
import {visibleDrawing,type RenderBoard} from './drawing-layer-model';
import {Board,Item,pathOf} from './model';
import {brushFor} from './brush-library';
import {filledInk,inkPath,guidePath} from './ink-engine';
import {fontFamily} from './fonts';
import {utilitySummary} from './utility-model';
import {contrastColor} from './block-style';
import {equationSize} from './math-layout';
import {shapePath,shapeTextBox,shapeColors,isSymbol} from './shapes';
import {connectionPath} from './connections';
import {imageBlob,blobData,storeImage} from './image-store';
const esc=(s:string)=>s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]!));
export function wrapText(item:Item){const limit=Math.max(1,Math.floor((item.shape?shapeTextBox(item).w:item.w-(item.type==='code'?48:0))/(item.size*.61)));return richPlainText(item).split('\n').flatMap(line=>{if(!line)return [''];const rows=[];while(line.length>limit){let cut=item.type==='code'?limit:line.lastIndexOf(' ',limit);if(cut<1)cut=limit;rows.push(line.slice(0,cut));line=line.slice(cut).replace(/^ /,'');}rows.push(line);return rows;});}
export function boardSvg(b:Board,equations:Record<string,{svg:string;width:number;height:number;error:string}>={},images:Record<string,string>={},transparent=false,connectionsOnly=false){
 b=visibleDrawing(b);b={...b,items:b.items.filter(i=>i.surface!=='notes'&&!i.hidden&&!b.items.some(p=>p.id===i.parentId&&p.hidden))};
 const painted=(i:Item)=>{const p=paintBounds(i);return '<image x="'+p.x+'" y="'+p.y+'" width="'+p.w+'" height="'+p.h+'" preserveAspectRatio="none" href="'+esc(images[i.id])+'" opacity="'+(i.opacity??1)+'" style="mix-blend-mode:'+(i.blendMode||'normal')+'"/>';};
 const dark=b.theme==='black',bg=dark?'#000000':'#ffffff',ink=dark?'#ffffff':'#000000';
 const connections=(b.edges||[]).map((e,n)=>{const from=b.items.find(i=>i.id===e.from),to=b.items.find(i=>i.id===e.to);if(!from||!to)return '';const p=connectionPath(from,to,e.style),edgeInk=e.color==='#252925'?ink:e.color;return `<defs><marker id="arrow-${n}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="${edgeInk}"/></marker></defs><path d="${p.d}" fill="none" stroke="${edgeInk}" stroke-width="2.5" ${e.dashed?'stroke-dasharray="8 6"':''} ${e.arrow?`marker-end="url(#arrow-${n})"`:''}/>${e.label?`<text x="${p.label.x}" y="${p.label.y-12}" text-anchor="middle" font-size="16" fill="${edgeInk}" font-family="Arial, sans-serif">${esc(e.label)}</text>`:''}`;}).join('');
 const text=(item:Item,index:number)=>{const foreground=item.color==='#252925'?(item.background?contrastColor(item.background):ink):item.color,style=`font-weight="${item.bold?'700':'400'}" font-style="${item.italic?'italic':'normal'}" text-decoration="${item.underline?'underline':'none'}"`;if(item.type==='table')item={...item,type:'text',text:(item.title||'Worksheet')+'\n'+Object.entries(item.tableData?.cells||{}).slice(0,40).map(([key,value])=>key+': '+value).join('\n')};if(item.type==='utility')item={...item,type:'text',text:(item.title||'Tool')+'\n'+utilitySummary(item)};const background=item.background?`<rect x="${item.x}" y="${item.y}" width="${item.w}" height="${item.h}" fill="${item.background}"/>`:'';if(item.shape){const box=shapeTextBox(item),x=item.x+box.x,y=item.y+box.y,rows=wrapText(item),clip='shape-text-'+index;return `<svg x="${item.x}" y="${item.y}" width="${item.w}" height="${item.h}" viewBox="0 0 100 100" preserveAspectRatio="none" overflow="visible">${isSymbol(item.shape)?`<rect x="2" y="2" width="96" height="96" rx="10" fill="${esc(item.fill||shapeColors[0])}" stroke="${esc(item.outline||'#697968')}" stroke-width="${item.outlineWidth??2}" vector-effect="non-scaling-stroke"/><svg x="12" y="8" width="76" height="64" viewBox="0 0 24 24"><path d="${shapePath(item.shape)}" fill="none" stroke="${esc(item.outline||'#697968')}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`:`<path d="${shapePath(item.shape)}" fill="${esc(item.fill||shapeColors[0])}" stroke="${esc(item.outline||'#697968')}" stroke-width="${item.outlineWidth??2}" vector-effect="non-scaling-stroke" stroke-linejoin="round"/>`}${item.shape==='sticky'?'<path d="M80 98V80H98" fill="#00000010"/>':''}</svg><defs><clipPath id="${clip}"><rect x="${x}" y="${y}" width="${box.w}" height="${box.h}"/></clipPath></defs>${item.title?`<text x="${x}" y="${Math.max(item.y+item.size,y-12)}" fill="${esc(item.color)}" font-size="${Math.min(20,item.size)}" font-weight="bold" font-family="Arial, sans-serif">${esc(item.title)}</text>`:''}<text x="${x}" y="${y+item.size}" fill="${esc(item.color)}" font-size="${item.size}" font-family="${b.font==='serif'?'Georgia, serif':b.font==='mono'?'monospace':'Arial, sans-serif'}" clip-path="url(#${clip})">${rows.map((line,n)=>`<tspan x="${x}" dy="${n?item.size*1.5:0}">${esc(line)||' '}</tspan>`).join('')}</text>`;}if(item.type==='image'){const src=images[item.imageId||''];return src?`<image x="${item.x}" y="${item.y}" width="${item.w}" height="${item.h}" preserveAspectRatio="xMidYMid meet" href="${esc(src)}"/>`:'';}if(item.type==='math'&&equations[item.id]?.svg&&!equations[item.id].error){const eq=equations[item.id],{width,height}=equationSize(eq.width,eq.height,item.w-40,item.size);const svg=eq.svg.replace(/width="[^"]*"/,`width="${width}"`).replace(/height="[^"]*"/,`height="${height}"`).replace('<svg ',`<svg x="${item.x+18}" y="${item.y+42}" `).replaceAll('currentColor',item.color==='#252925'?ink:item.color);return `<rect x="${item.x}" y="${item.y}" width="${item.w}" height="${Math.max(item.h,height+60)}" rx="10" fill="${dark?'#141414':'#f9f6ed'}" stroke="${dark?'#303030':'#ded7c6'}"/><text x="${item.x+18}" y="${item.y+23}" font-size="11" fill="${dark?'#909090':'#88816f'}" font-family="monospace">Equation</text>${svg}`;}const code=item.type==='code',rows=wrapText(item),lh=item.size*1.5;return `${background}${code?`<rect x="${item.x}" y="${item.y}" width="${item.w}" height="${Math.max(item.h,rows.length*lh+65)}" rx="12" fill="${item.background||(dark?'#000000':'#ffffff')}" stroke="${dark?'#303030':'#dcded4'}"/><text x="${item.x+24}" y="${item.y+26}" fill="${dark?'#909090':'#7e8675'}" font-size="12" font-family="monospace">${esc(item.language)} / CODE</text>`:''}<text x="${item.x+(code?24:0)}" y="${item.y+(code?62:item.size)}" fill="${foreground}" ${style} font-size="${item.size}" font-family="${item.fontId||b.textFont?esc(fontFamily(item.fontId||b.textFont)):code?'monospace':b.font==='serif'?'Georgia, serif':b.font==='mono'?'monospace':'Arial, sans-serif'}">${rows.map((line,index)=>`<tspan x="${item.x+(code?24:0)}" dy="${index?lh:0}">${esc(line)||' '}</tspan>`).join('')}</text>`;};
 const decorated=(i:Item,n:number)=>{const shadow=i.shadow?'<defs><filter id="object-shadow-'+n+'" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="0" dy="'+Math.round(i.shadow/3)+'" stdDeviation="'+i.shadow/3+'" flood-color="#000000" flood-opacity="0.2"/></filter></defs><rect x="'+i.x+'" y="'+i.y+'" width="'+i.w+'" height="'+i.h+'" rx="'+(i.corner||0)+'" fill="'+(i.background||bg)+'" filter="url(#object-shadow-'+n+')"/>':'';const border=i.frameStyle&&i.frameStyle!=='none'?'<rect x="'+i.x+'" y="'+i.y+'" width="'+i.w+'" height="'+i.h+'" rx="'+(i.corner||0)+'" fill="none" stroke="'+(i.frameColor||i.color)+'" stroke-width="'+(i.frameWidth??1)+'" '+(i.frameStyle==='dashed'||i.frameStyle==='sketch'?'stroke-dasharray="5 4"':'')+'/>'+ (i.frameStyle==='sketch'?'<rect x="'+(i.x-3)+'" y="'+(i.y-3)+'" width="'+(i.w+6)+'" height="'+(i.h+6)+'" fill="none" stroke="'+(i.frameColor||i.color)+'" stroke-width="1"/>':''):'';return '<g opacity="'+(i.opacity??1)+'">'+shadow+text(i,n)+border+'</g>';};
 const render=(items:Item[])=>items.map((i,n)=>i.paintVersion===2&&images[i.id]?painted(i):i.type==='stroke'?`<path d="${filledInk(i)?inkPath(i):i.inkGuide?guidePath(i):pathOf(i.points)}" fill="${filledInk(i)?(i.color==='#252925'?ink:i.color):'none'}" stroke="${filledInk(i)?'none':i.color==='#252925'?ink:i.color}" stroke-width="${i.size}" stroke-linecap="${brushFor(i.brush).cap}" ${brushFor(i.brush).dash?`stroke-dasharray="${brushFor(i.brush).dash}"`:''} stroke-linejoin="round" style="mix-blend-mode:${i.blendMode||'normal'}" opacity="${(i.opacity??(i.highlight?.38:1))*(i.brushSettings?.flow??1)}"/>`:decorated(i,n)).join('');
 const objects=render(b.items.filter(i=>i.type!=='stroke'));
 const inkGroups=((b as RenderBoard).renderLayers||[]).map(l=>'<g opacity="'+(l.opacity??1)+'" style="mix-blend-mode:'+(l.blend||'normal')+'">'+render(b.items.filter(i=>i.type==='stroke'&&(i.drawLayerId||'ink')===l.id))+'</g>').join('');
 return `<svg xmlns="http://www.w3.org/2000/svg" width="${b.width??1600}" height="${b.height}" viewBox="0 0 ${b.width??1600} ${b.height}"><defs><pattern id="dots" width="26" height="26" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r="0.8" fill="${dark?'#606060':'#a8aa9e'}" opacity="0.35"/></pattern><pattern id="lines" width="${b.width??1600}" height="32" patternUnits="userSpaceOnUse"><path d="M0 31.5H${b.width??1600}" stroke="${dark?'#343434':'#dedfd4'}" stroke-width="1"/></pattern></defs>${transparent?'':`<rect width="${b.width??1600}" height="${b.height}" fill="${bg}"/>`}${!transparent&&b.grid!=='blank'?`<rect width="${b.width??1600}" height="${b.height}" fill="url(#${b.grid})"/>`:''}${connections}${connectionsOnly?'':objects+inkGroups}</svg>`;
}
export function download(blob:Blob,name:string){const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),3000);}
export type ExportFormat='png'|'png4k'|'png720'|'svg'|'json'|'pdf'|'docx'|'pptx'|'xlsx';
export function contentHeight(b:Board){return Math.min(100000,Math.max(900,...b.items.map(i=>i.type==='stroke'?Math.max(0,...i.points.map(p=>p[1]))+i.size+50:i.y+(['image','document','link','file','utility','table'].includes(i.type)||i.shape?i.h:Math.max(i.h,wrapText(i).length*i.size*1.5+65))+60)));}
export function contentWidth(b:Board){return Math.min(100000,Math.max(1600,...b.items.map(i=>i.type==='stroke'?Math.max(0,...i.points.map(p=>p[0]))+i.size+60:i.x+i.w+60)));}
export type ExportRegion={x:number;y:number;w:number;h:number};
// Navigable space never determines the default image's dimensions.
export function contentBounds(board:Board,padding=32):ExportRegion{
 const b=visibleDrawing(board),items=b.items.filter(i=>i.surface!=='notes'&&!i.hidden&&!b.items.some(p=>p.id===i.parentId&&p.hidden));
 let left=Infinity,top=Infinity,right=-Infinity,bottom=-Infinity;
 for(const i of items){
  if(i.type==='text'&&!i.text.trim()&&!i.background&&!i.frameStyle)continue;
  let x=i.x,y=i.y,w=i.w,h=i.h;
  if(i.type==='stroke'){
   if(!i.points.length)continue;
   if(i.paintVersion===2){const p=paintBounds(i);({x,y,w,h}=p);}
   else{let r=-Infinity,d=-Infinity;x=y=Infinity;for(const p of i.points){x=Math.min(x,p[0]);y=Math.min(y,p[1]);r=Math.max(r,p[0]);d=Math.max(d,p[1]);}const margin=i.size/2+4;x-=margin;y-=margin;w=r-x+margin;h=d-y+margin;}
  }else if(i.type==='text'||i.type==='code')h=Math.max(h,wrapText(i).length*i.size*1.5+(i.type==='code'?65:0));
  const extra=(i.shadow||0)+(i.frameWidth||0)+4;
  left=Math.min(left,x-extra);top=Math.min(top,y-extra);right=Math.max(right,x+w+extra);bottom=Math.max(bottom,y+h+extra);
 }
 if(!Number.isFinite(left))return {x:0,y:0,w:1600,h:900};
 left=Math.max(0,Math.floor(left-padding));top=Math.max(0,Math.floor(top-padding));
 return {x:left,y:top,w:Math.max(1,Math.ceil(right+padding)-left),h:Math.max(1,Math.ceil(bottom+padding)-top)};
}
export function imageExportArea(b:Board):ExportRegion{
 if(!b.frames?.length)return contentBounds(b);
 const x=Math.min(...b.frames.map(f=>f.x)),y=Math.min(...b.frames.map(f=>f.y)),right=Math.max(...b.frames.map(f=>f.x+f.w)),bottom=Math.max(...b.frames.map(f=>f.y+f.h));
 const area={x,y,w:right-x,h:bottom-y};
 const content=contentBounds(b,0);
 if(!b.items.some(i=>i.surface!=='notes'&&!i.hidden&&(i.type!=='text'||i.text.trim())))return area;
 const left=Math.min(x,content.x),top=Math.min(y,content.y);
 return {x:left,y:top,w:Math.max(right,content.x+content.w)-left,h:Math.max(bottom,content.y+content.h)-top};
}
export function exportPlan(b:Board,format:ExportFormat,region?:ExportRegion){const area=region||imageExportArea(b),logicalWidth=area.w,logicalHeight=area.h;if(format.startsWith('png')||format==='svg'){const longest=format==='png4k'?3840:format==='png720'?1280:Infinity,scale=Math.min(format==='png'||format==='svg'?1:Infinity,longest/Math.max(logicalWidth,logicalHeight),8192/logicalWidth,8192/logicalHeight,Math.sqrt(16000000/(logicalWidth*logicalHeight)));return {width:Math.max(1,Math.floor(logicalWidth*scale)),height:Math.max(1,Math.floor(logicalHeight*scale)),logicalWidth,logicalHeight,columns:1,rows:1,pages:1};}const columns=Math.ceil(contentWidth(b)/1600),rows=Math.ceil(contentHeight(b)/2200);return {width:1600,height:2200,logicalWidth:1600,logicalHeight:2200,columns,rows,pages:columns*rows};}
async function raster(svg:string,width:number,height:number){const url=URL.createObjectURL(new Blob([svg],{type:'image/svg+xml'}));try{const img=new Image();await new Promise<void>((resolve,reject)=>{img.onload=()=>resolve();img.onerror=()=>reject(new Error('Image export failed.'));img.src=url;});const canvas=document.createElement('canvas');canvas.width=width;canvas.height=height;const ctx=canvas.getContext('2d');if(!ctx)throw new Error('Export unavailable.');ctx.drawImage(img,0,0,width,height);const blob=await new Promise<Blob|null>(r=>canvas.toBlob(r,'image/png'));canvas.width=canvas.height=1;if(!blob)throw new Error('Image export failed.');return new Uint8Array(await blob.arrayBuffer());}finally{URL.revokeObjectURL(url);}}
export async function exportBoard(b:Board,format:ExportFormat,owner?:string,progress:(message:string)=>void=()=>{},region?:ExportRegion){
 if(format!=='json')b=visibleDrawing(b);if(format!=='json')b={...b,items:b.items.filter(i=>i.surface!=='notes'&&!i.hidden&&!b.items.some(p=>p.id===i.parentId&&p.hidden))};
 if(format==='docx'||format==='pptx'||format==='xlsx'){const {officeExport}=await import('./office-export');return officeExport(b,format,owner,progress);}
 if(format.startsWith('png')||format==='svg'){const {exportWholeBoard}=await import('./whole-export');return exportWholeBoard(b,format,owner,progress,region);}
 if(b.items.some(i=>i.type==='document')&&format!=='json'){const {exportDocuments}=await import('./document-export');return exportDocuments(b,format,owner,progress);}
 const name=b.title.replace(/[^\p{L}\p{N} _-]/gu,'').trim()||'Boarder',images:Record<string,string>={};
 for(const i of b.items)if(i.type==='image'&&i.imageId&&!images[i.imageId]){progress('Preparing images…');images[i.imageId]=await blobData(await imageBlob(i.imageId,owner));}
 if(format==='json'){download(new Blob([JSON.stringify({format:'boarder-v2',board:b,images})],{type:'application/json'}),name+'.boarder.json');return;}
 for(const i of b.items)if(i.paintVersion===2){images[i.id]=paintSnapshot({...i,color:i.color==='#252925'?(!i.parentId&&b.theme==='black'?'#ffffff':'#000000'):i.color}).url;}
 const equations:Record<string,{svg:string;width:number;height:number;error:string}>={};if(b.items.some(i=>i.type==='math')){const math=await import('./math-engine');for(const item of b.items.filter(i=>i.type==='math')){equations[item.id]=math.renderEquation(item.text);if(equations[item.id].error)throw new Error('Fix the highlighted equation syntax before exporting.');}}
 const plan=exportPlan(b,format);const svg=boardSvg({...b,width:contentWidth(b),height:plan.rows*plan.logicalHeight},equations,images);
 
 const pdf=format==='pdf'?new (await import('jspdf')).jsPDF({unit:'mm',format:'a4',compress:true}):null;
 const files:Record<string,Uint8Array>={};
 for(let index=0;index<plan.pages;index++){
  progress(`Exporting page ${index+1} of ${plan.pages}…`);
  const column=index%plan.columns,row=Math.floor(index/plan.columns);
  const page=svg.replace(/^<svg [^>]+>/,`<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="${plan.logicalHeight}" viewBox="${column*1600} ${row*plan.logicalHeight} 1600 ${plan.logicalHeight}">`);
  const data=await raster(page,plan.width,plan.height);
  if(pdf){if(index)pdf.addPage();pdf.addImage(data,'PNG',8,8,194,194*plan.height/plan.width,undefined,'FAST');}
  
  else files[`${name}-${String(index+1).padStart(3,'0')}.png`]=data;
  await new Promise<void>(r=>setTimeout(r,0));
 }
 if(pdf){download(pdf.output('blob'),name+'.pdf');return;}
 if(plan.pages===1){download(new Blob([Object.values(files)[0] as BlobPart],{type:'image/png'}),name+'.png');return;}
 progress('Packing image pages…');const {zipSync}=await import('fflate');download(new Blob([zipSync(files,{level:0}) as BlobPart],{type:'application/zip'}),name+'.png-pages.zip');
}
export async function importImages(data:{images?:Record<string,string>},board:Board,owner?:string){const refs=new Map<string,string>();for(const item of board.items){if(item.type!=='image'||!item.imageId)continue;const old=item.imageId;if(refs.has(old)){item.imageId=refs.get(old);continue;}const src=data.images?.[old];if(!src||!/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(src))throw new Error('This backup is missing an image.');const blob=await (await fetch(src)).blob();if(blob.size>3000000)throw new Error('An image in this backup is too large.');const id=crypto.randomUUID();await storeImage(id,blob,owner);refs.set(old,id);item.imageId=id;}}
