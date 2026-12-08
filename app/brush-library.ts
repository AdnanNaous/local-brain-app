import {defaultBrushSettings,type BrushSettings} from './brush-settings';
export type BrushPreset={id:string;label:string;family:string;width:number;opacity:number;cap:'round'|'butt'|'square';dash?:string;highlight?:boolean;settings?:BrushSettings};
const families=[
 {id:'pen',label:'Smooth pen',family:'Ink',width:1,step:.7,opacity:1,cap:'round'},
 {id:'pencil',label:'Graphite',family:'Graphite',width:.8,step:.4,opacity:.45,cap:'round'},
 {id:'marker',label:'Marker',family:'Marker',width:4,step:2,opacity:.86,cap:'square'},
 {id:'highlighter',label:'Highlighter',family:'Highlight',width:12,step:3,opacity:.3,cap:'butt',highlight:true},
 {id:'fineliner',label:'Fineliner',family:'Fine',width:1,step:.2,opacity:1,cap:'butt'},
 {id:'chalk',label:'Chalk',family:'Chalk',width:2,step:1,opacity:.6,cap:'round',dash:'1 1.5'},
 {id:'stipple',label:'Stipple',family:'Dots',width:2,step:.7,opacity:.9,cap:'round',dash:'0 5'},
 {id:'dash',label:'Dashed ink',family:'Dashes',width:1,step:.5,opacity:1,cap:'butt',dash:'8 5'},
 {id:'wash',label:'Wash',family:'Wash',width:8,step:4,opacity:.12,cap:'round'},
 {id:'ribbon',label:'Ribbon',family:'Ribbon',width:3,step:2,opacity:.8,cap:'square',dash:'18 2'},
] as const;
// The first four IDs remain compatible with existing boards.
export const brushes:BrushPreset[]=[...families.slice(0,4).map(f=>({id:f.id,label:f.label,family:f.family,width:f.id==='pen'?5:f.id==='pencil'?1.5:f.id==='marker'?7:25,opacity:f.opacity,cap:f.cap,...('highlight' in f?{highlight:true}:{})})),...families.flatMap((f,index)=>Array.from({length:index<4?9:10},(_,n)=>({id:`${f.id}-${n+1}`,label:`${f.label} ${n+1}`,family:f.family,width:Math.max(1,Number((f.width+n*f.step).toFixed(1))),opacity:f.opacity,cap:f.cap,...('dash' in f?{dash:f.dash}:{}),...('highlight' in f?{highlight:true}:{})})))];
const textures=['fine','soft','dry','dense','scattered','angled','light','rough','broad','expressive'];
for(const [n,b] of brushes.entries()){const family=b.id.split('-')[0],variant=Number(b.id.split('-')[1]||1)-1;const tip:BrushSettings['tip']=family==='pencil'?'graphite':family==='marker'||family==='highlighter'?'chisel':family==='chalk'?'chalk':family==='stipple'?'dots':family==='wash'?'wash':family==='ribbon'?'ribbon':'ink';if(family!=='dash')b.settings={...defaultBrushSettings,tip,spacing:tip==='dots'?.5+variant*.12:tip==='graphite'||tip==='chalk'?.1+variant*.035:.1+variant*.01,scatter:tip==='graphite'||tip==='chalk'?variant*.07:tip==='wash'?.1+variant*.05:0,grain:.15+variant*.085,angle:15+variant*12,thinning:family==='highlighter'?0:tip==='graphite'||tip==='chalk'?.5+variant*.05:tip==='ink'?.15+variant*.075:.2+variant*.05,flow:tip==='wash'?.35+variant*.06:.65+variant*.035};if(b.id.includes('-'))b.label=b.label.replace(/ \d+$/,'')+' · '+textures[variant];if(family==='wash')b.width=16+variant*4;if(family==='pencil')b.width=3+variant;if(family==='chalk')b.width=8+variant*2;}
export const brushFor=(id?:string)=>brushes.find(b=>b.id===id)||brushes[0];

// Opaque starting points except intentional highlights; flow is deposited by the paint engine.
for(const b of brushes){if(b.family==='Graphite'){b.opacity=1;b.width=Math.max(4,b.width);}else if(b.family==='Chalk'||b.family==='Marker')b.opacity=1;else if(b.family==='Wash')b.opacity=.75;if(b.settings&&b.settings.tip==='ink')b.settings.flow=1;}
