import { z } from 'zod';
import {brushSettingsSchema} from './brush-settings';
import {symbolCatalog} from './shape-library';
export const MAX_CANVAS=100000;
export const canvasWidth=(b:Pick<Board,'width'>)=>b.width??1600;
export const coreShapeIds=['sticky','rectangle','rounded','circle','ellipse','diamond','triangle','pentagon','hexagon','octagon','star','heart','cloud','speech','capsule','parallelogram','trapezoid','arrow-right','arrow-left','chevron'] as const;
export const shapeIds=[...coreShapeIds,...symbolCatalog.map(s=>s.id)] as const;
export const pointSchema = z.union([z.tuple([z.number().finite().min(0).max(MAX_CANVAS),z.number().finite().min(0).max(100000)]),z.tuple([z.number().finite().min(0).max(MAX_CANVAS),z.number().finite().min(0).max(100000),z.number().finite().min(0).max(1)])]);
export const itemSchema = z.object({
 id: z.string().min(1).max(80), type: z.enum(['text','code','math','image','stroke','document','link','file','utility','table']),
 surface:z.enum(['canvas','notes']).optional(),notePageId:z.string().max(80).optional(),utilityCompact:z.boolean().optional(),tableData:z.object({rows:z.number().int().min(1).max(100),cols:z.number().int().min(1).max(26),cells:z.record(z.string().regex(/^[A-Z]{1,2}[1-9][0-9]{0,2}$/),z.string().max(2000)).refine(c=>Object.keys(c).length<=2600,'Too many worksheet cells')}).optional(),
 utility:z.enum(['calculator','timer','stopwatch','converter','search','ocr','recorder','flashcards','planner','grades','reading','counter','randomizer','breathing']).optional(),collapsed:z.boolean().optional(),
 utilityState:z.object({count:z.number().int().min(-100000).max(100000).optional(),sides:z.number().int().min(2).max(1000).optional(),roll:z.number().int().min(1).max(1000).optional(),breathingStarted:z.number().finite().min(0).optional(),cards:z.array(z.object({front:z.string().max(1000),back:z.string().max(2000),remembered:z.boolean().optional()})).max(100).optional(),tasks:z.array(z.object({text:z.string().max(1000),done:z.boolean().optional(),due:z.string().max(10).optional()})).max(100).optional(),grades:z.array(z.object({name:z.string().max(100),score:z.number().finite().min(0).max(100000),outOf:z.number().finite().min(1).max(100000),weight:z.number().finite().min(0).max(100000)})).max(30).optional(),goal:z.number().int().min(1).max(100000).optional(),completed:z.number().int().min(0).max(100000).optional(),expression:z.string().max(1500).optional(),degrees:z.boolean().optional(),result:z.string().max(5000).optional(),ans:z.number().finite().optional(),memory:z.number().finite().optional(),history:z.array(z.object({expression:z.string().max(1500),result:z.string().max(5000)})).max(12).optional(),query:z.string().max(2000).optional(),engine:z.enum(['https://www.google.com/search?q=','https://duckduckgo.com/?q=','https://www.bing.com/search?q=','https://scholar.google.com/scholar?q=']).optional(),value:z.string().max(100).optional(),unit:z.enum(['km-mi','mi-km','kg-lb','lb-kg','c-f','f-c','cm-in','in-cm','h-min','min-h']).optional(),minutes:z.number().min(1).max(180).optional(),end:z.number().finite().min(0).optional(),remaining:z.number().min(0).max(10800).optional(),started:z.number().finite().min(0).optional(),elapsed:z.number().finite().min(0).optional(),extracted:z.string().max(40000).optional()}).optional(),
 x: z.number().finite().min(0).max(MAX_CANVAS), y: z.number().finite().min(0).max(100000),
 w: z.number().finite().min(40).max(MAX_CANVAS), h: z.number().finite().min(30).max(100000),
 text: z.string().max(40000), richDoc:z.string().max(200000).optional(), color: z.string().regex(/^#[0-9a-fA-F]{6}$/),
 size: z.number().finite().min(1).max(72), points: z.array(pointSchema).max(15000),
 imageId:z.string().uuid().optional(),
 assetId:z.string().uuid().optional(),format:z.enum(['pdf','docx','pptx','xlsx','xls','csv','txt','md','file','video','audio']).optional(),page:z.number().int().min(0).max(499).optional(),sheet:z.string().max(200).optional(),rowStart:z.number().int().min(0).max(1048575).optional(),colStart:z.number().int().min(0).max(16383).optional(),rowCount:z.number().int().min(1).max(40).optional(),colCount:z.number().int().min(1).max(12).optional(),
 parentId:z.string().min(1).max(80).optional(),locked:z.boolean().optional(),url:z.string().url().max(3000).refine(s=>/^https?:\/\//i.test(s),'HTTP(S) links only').optional(),
 mime:z.string().max(120).optional(),bytes:z.number().int().min(0).max(200*1048576).optional(),smooth:z.boolean().optional(),pressure:z.boolean().optional(),background:z.string().regex(/^#[0-9a-fA-F]{6}$/).optional(),fontId:z.string().regex(/^[a-z0-9-]{1,60}$/).optional(),bold:z.boolean().optional(),italic:z.boolean().optional(),underline:z.boolean().optional(),align:z.enum(['left','center','right']).optional(),tags:z.array(z.string().max(60)).max(20).optional(),groupId:z.string().max(80).optional(),
 brushSettings:brushSettingsSchema.optional(),paintVersion:z.literal(2).optional(),
 inkGuide:z.enum(['line','rectangle','ellipse']).optional(),blendMode:z.enum(['normal','multiply','screen','overlay']).optional(),drawLayerId:z.string().max(80).optional(),stabilization:z.number().min(0).max(1).optional(),pressureCurve:z.number().min(.25).max(3).optional(),brush:z.string().regex(/^((pen|pencil|marker|highlighter|fineliner|chalk|stipple|dash|wash|ribbon)(-(?:[1-9]|10))?|custom-[a-f0-9-]{36})$/).optional(),opacity:z.number().min(.05).max(1).optional(),hidden:z.boolean().optional(),
 shape:z.enum(shapeIds).optional(), fill:z.string().regex(/^#[0-9a-fA-F]{6}$/).optional(),
 outline:z.string().regex(/^#[0-9a-fA-F]{6}$/).optional(), outlineWidth:z.number().finite().min(0).max(12).optional(),
 frameStyle:z.enum(['none','solid','dashed','sketch']).optional(),frameColor:z.string().regex(/^#[0-9a-fA-F]{6}$/).optional(),frameWidth:z.number().min(0).max(8).optional(),shadow:z.number().min(0).max(24).optional(),corner:z.number().min(0).max(24).optional(),
 kind:z.enum(['note','node','frame']).optional(), title:z.string().max(200).optional(),
 nodeKind:z.enum(['trigger','step','condition','output']).optional(),
 highlight: z.boolean(), language: z.string().max(30),
});
export const edgeSchema=z.object({id:z.string().min(1).max(80),from:z.string().min(1).max(80),to:z.string().min(1).max(80),label:z.string().max(200),color:z.string().regex(/^#[0-9a-fA-F]{6}$/),style:z.enum(['curve','straight','step']),dashed:z.boolean(),arrow:z.boolean()});
export const boardSchema = z.object({
 layoutMode:z.enum(['freeform','document','worksheet','flow']).optional(),
 id:z.string().min(1).max(80), title:z.string().min(1).max(120),
 theme:z.enum(['paper','white','black']), grid:z.enum(['dots','lines','blank','squares','isometric']),
 brushSound:z.boolean().optional(),brushVolume:z.number().min(0).max(1).optional(),
 controlOpacity:z.number().min(.35).max(1).optional(),controlBlur:z.number().min(0).max(16).optional(),
 gridSize:z.number().min(12).max(80).optional(),gridContrast:z.number().min(.1).max(.8).optional(),snap:z.boolean().optional(),textFont:z.string().regex(/^[a-z0-9-]{1,60}$/).optional(),tagColors:z.record(z.string().max(100),z.string().regex(/^#[0-9a-fA-F]{6}$/)).optional(),
 font:z.enum(['system','serif','mono']).optional(),
 tags:z.array(z.string().max(100)).max(50).optional(),category:z.enum(['workspace','note','journal','study','idea','reminder']).optional(),favorite:z.boolean().optional(),remind:z.string().max(40).refine(s=>!s||Number.isFinite(Date.parse(s)),'Invalid reminder date').optional(),done:z.boolean().optional(),sourceId:z.string().max(150).optional(),sourceUpdated:z.string().max(40).optional(),
 customBrushes:z.array(z.object({id:z.string().regex(/^custom-[a-f0-9-]{36}$/),name:z.string().min(1).max(60),width:z.number().min(1).max(72),opacity:z.number().min(.05).max(1),settings:brushSettingsSchema})).max(40).optional(),
 boardFormat:z.enum(['canvas','word','sheet','slides','square','portrait','landscape','story','a3','a5','letter','legal','slides43','hd','uhd','custom']).optional(),pageWidth:z.number().int().min(100).max(10000).optional(),pageHeight:z.number().int().min(100).max(10000).optional(),frames:z.array(z.object({id:z.string().max(80),name:z.string().max(100),x:z.number().min(0).max(100000),y:z.number().min(0).max(100000),w:z.number().min(100).max(10000),h:z.number().min(100).max(10000)})).max(100).optional(),
 quickTools:z.array(z.enum(['note','code','math','upload','eraser','shapes','layers','link','calculator','timer','stopwatch','converter','search','ocr','recorder','flashcards','planner','grades','reading','counter','randomizer','breathing'])).max(8).optional(),
 canvasControls:z.array(z.object({adaptive:z.boolean().optional(),id:z.string().uuid(),action:z.string().regex(/^[a-z0-9-]{1,60}$/),label:z.string().min(1).max(80),x:z.number().finite().min(0).max(1),y:z.number().finite().min(0).max(1),w:z.number().finite().min(96).max(720),h:z.number().finite().min(64).max(640),locked:z.boolean(),background:z.string().regex(/^#[0-9a-fA-F]{6}$/),color:z.string().regex(/^#[0-9a-fA-F]{6}$/),corner:z.number().min(0).max(24)})).max(24).optional(),
 controls:z.object({toolbar:z.boolean(),colors:z.boolean(),status:z.boolean(),headers:z.boolean(),branding:z.boolean()}).optional(),
 width:z.number().int().min(100).max(MAX_CANVAS).optional(),
 height:z.number().int().min(100).max(100000), drawLayers:z.array(z.object({id:z.string().min(1).max(80),name:z.string().max(80),hidden:z.boolean().optional(),locked:z.boolean().optional(),opacity:z.number().min(.05).max(1).optional(),blend:z.enum(['normal','multiply','screen','overlay']).optional()})).max(64).optional(),items:z.array(itemSchema).max(2000),
 edges:z.array(edgeSchema).max(5000).optional(),
 updatedAt:z.number().finite(), revision:z.number().int().min(0), deleted:z.boolean().optional(),
}).superRefine((b,c)=>{const ids=new Set(b.items.map(i=>i.id));if(ids.size!==b.items.length)c.addIssue({code:'custom',message:'Duplicate block IDs'});if(new Set(b.edges?.map(e=>e.id)).size!==(b.edges?.length||0))c.addIssue({code:'custom',message:'Duplicate connection IDs'});if(b.edges?.some(e=>!ids.has(e.from)||!ids.has(e.to)||e.from===e.to))c.addIssue({code:'custom',message:'Invalid connection endpoints'});if(b.items.some(i=>i.type==='document'&&(!i.assetId||!i.format)))c.addIssue({code:'custom',message:'Document reference missing'});if((b.frames||[]).some(f=>f.x+f.w>100000||f.y+f.h>100000))c.addIssue({code:'custom',message:'Page exceeds canvas'});if(b.items.some(i=>i.tableData&&Object.keys(i.tableData.cells).some(key=>{const m=key.match(/^([A-Z]+)([0-9]+)$/)!;const col=[...m[1]].reduce((n,c)=>n*26+c.charCodeAt(0)-64,0);return col>i.tableData!.cols||Number(m[2])>i.tableData!.rows;})))c.addIssue({code:'custom',message:'Cell outside worksheet'});if(b.items.some(i=>i.type==='table'&&!i.tableData))c.addIssue({code:'custom',message:'Worksheet data missing'});if(b.items.some(i=>i.type==='utility'&&!i.utility))c.addIssue({code:'custom',message:'Utility kind missing'});if(b.items.some(i=>i.type==='file'&&!i.assetId))c.addIssue({code:'custom',message:'File reference missing'});if(b.items.some(i=>i.type==='link'&&!i.url))c.addIssue({code:'custom',message:'Link URL missing'});if(b.items.some(i=>i.parentId&&!ids.has(i.parentId)))c.addIssue({code:'custom',message:'Annotation parent missing'});if(b.items.some(i=>i.type==='image'&&!i.imageId))c.addIssue({code:'custom',message:'Image reference missing'});if(b.items.some(i=>i.type==='math'&&i.text.length>8000))c.addIssue({code:'custom',message:'Equation too long'});if(b.items.reduce((n,i)=>n+i.points.length,0)>100000)c.addIssue({code:'custom',message:'Too many drawing points'});});
export type Board = z.infer<typeof boardSchema>;
export type Edge=z.infer<typeof edgeSchema>;
export type Item = z.infer<typeof itemSchema>;
export type Tool = 'select'|'hand'|'text'|'code'|'math'|'pen'|'highlight'|'eraser';
export const uid=()=>crypto.randomUUID();
export function newBoard(title='Untitled board'):Board {return {id:uid(),title,theme:'white',grid:'dots',width:1600,height:900,items:[],updatedAt:Date.now(),revision:0};}
export function exampleBoard():Board {
 const b=newBoard('A little room to think');
 b.items=[
 {id:uid(),type:'text',x:125,y:105,w:750,h:130,text:'Good ideas need\na little breathing room.',color:'#252925',size:46,points:[],highlight:false,language:'text'},
 {id:uid(),type:'text',x:130,y:275,w:670,h:85,text:'A thought, a few lines of code, a sketch.\nMake them all feel at home.',color:'#777b71',size:22,points:[],highlight:false,language:'text'},
 {id:uid(),type:'code',x:130,y:425,w:600,h:285,text:'public class Welcome {\n    public static void main(String[] args) {\n        System.out.println("Room for your next idea.");\n    }\n}',color:'#252925',size:18,points:[],highlight:false,language:'Java'},
 {id:uid(),type:'text',x:850,y:455,w:460,h:80,text:'Think it. Sketch it.\nConnect the dots.',color:'#68765d',size:27,points:[],highlight:false,language:'text'},
 {id:uid(),type:'stroke',x:0,y:0,w:100,h:100,text:'',color:'#ecd35c',size:35,points:[[850,522],[920,521],[1020,524],[1150,521]],highlight:true,language:'text'},
 {id:uid(),type:'stroke',x:0,y:0,w:100,h:100,text:'',color:'#68765d',size:3,points:[[800,558],[777,594],[743,610],[720,607],[740,591],[720,607],[744,621]],highlight:false,language:'text'},
 {id:uid(),type:'text',x:135,y:835,w:890,h:45,text:'This is your playground. Edit anything, or start with a blank board.',color:'#909087',size:18,points:[],highlight:false,language:'text'},
 ];return b;
}
export function pathOf(points:number[][]){const pair=(p:number[])=>p.slice(0,2).join(',');if(!points.length)return '';if(points.length===1)return `M${pair(points[0])} l0.1,0.1`;let d=`M${pair(points[0])}`;for(let n=1;n<points.length-1;n++){const p=points[n],next=points[n+1];d+=` Q${pair(p)} ${(p[0]+next[0])/2},${(p[1]+next[1])/2}`;}return d+' L'+pair(points.at(-1)!);}

