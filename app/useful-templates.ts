import {newBoard,uid,type Board,type Item} from './model';
import {convertFormat} from './board-formats';
export const usefulTemplates=[
 {id:'useful-notebook',name:'Study notebook',description:'A note page with explanations, practice tasks and a code block.'},
 {id:'useful-cornell',name:'Cornell study page',description:'Cues on the left, detailed notes on the right and a summary below.'},
 {id:'useful-week',name:'Weekly planner',description:'An editable timetable with days, time slots and priorities.'},
 {id:'useful-slides',name:'Presentation storyboard',description:'Six editable slides with a clear outline and speaker notes.'},
 {id:'useful-sketchbook',name:'Drawing sketchbook',description:'A square drawing page with Sketch, Ink and Color layers.'},
 {id:'useful-code',name:'Code & test bench',description:'Code on one side, test cases and review steps on the other.'},
 {id:'useful-research',name:'Research matrix',description:'Track sources, claims, evidence and confidence in an editable table.'},
 {id:'useful-journal',name:'Daily journal',description:'Reflect, record a moment, and plan tomorrow inside one note page.'},
] as const;
function text(title:string,value:string,x:number,y:number,w=480,h=300):Item{return {id:uid(),type:'text',kind:'note',surface:'canvas',title,text:value,x,y,w,h,color:'#252925',size:18,points:[],language:'text',highlight:false};}
function table(title:string,cells:Record<string,string>,rows=30,cols=8):Item{return {...text(title,'',100,120,1100,600),type:'table',tableData:{rows,cols,cells}};}
export function usefulWorkspace(id:string):Board|undefined{
 const preset=usefulTemplates.find(t=>t.id===id);if(!preset)return;let b=newBoard(preset.name);
 if(id==='useful-notebook'||id==='useful-journal'){b.category=id==='useful-journal'?'journal':'note';b.grid='blank';const root={...text(id==='useful-journal'?new Date().toLocaleDateString():'Study notebook',id==='useful-journal'?'# Today\nWhat stayed with me?\n\n# A moment worth keeping\n\n# Tomorrow\n- [ ] One small next step':'# Topic\nExplain the main idea in your own words.\n\n# Worked example\n\n# Questions to revisit\n- [ ] Check my understanding',80,80),surface:'notes' as const};b.items=[root];if(id==='useful-notebook')b.items.push({...text('Practice code','// Try the example here\n',0,0),type:'code',surface:'notes',notePageId:root.id,language:'JavaScript',w:600,h:300});return b;}
 if(id==='useful-week'){b=convertFormat(b,'sheet');const cells:Record<string,string>={A1:'Time',B1:'Monday',C1:'Tuesday',D1:'Wednesday',E1:'Thursday',F1:'Friday',G1:'Saturday',H1:'Sunday'};for(let n=0;n<12;n++)cells['A'+(n+2)]=String(n+8).padStart(2,'0')+':00';b.items=[table('Weekly schedule',cells,30,8),text('This week','## Priorities\n- [ ] Main goal\n- [ ] Follow-up\n\n## Review\nWhat helped me make progress?',1260,120,420,400)];return b;}
 if(id==='useful-research'){b=convertFormat(b,'sheet');b.items=[table('Research evidence',{A1:'Topic',B1:'Source / URL',C1:'Claim',D1:'Evidence',E1:'Confidence',F1:'Next question'},40,6)];return b;}
 if(id==='useful-sketchbook'){b=convertFormat(b,'square');b.grid='blank';b.drawLayers=[{id:'sketch',name:'Sketch'},{id:'ink',name:'Ink'},{id:'color',name:'Color'}];return b;}
 if(id==='useful-cornell'){b=convertFormat(b,'word');b.items=[text('Cues / questions','- Key term\n- Question to test',100,140,200,730),text('Notes','# Topic\n\nExplanation\n\nExample\n\nConnections',330,140,500,730),text('Summary','Explain the whole topic in a few sentences.',100,900,730,210)];return b;}
 if(id==='useful-code'){b.items=[{...text('Implementation','function solve(input) {\n  // Build your solution\n  return input;\n}\n',100,140,650,550),type:'code',language:'JavaScript'},text('Test cases','## Inputs and expected outputs\n| Input | Expected | Actual |\n| --- | --- | --- |\n| Small case | | |\n| Edge case | | |\n\n## Review\n- [ ] Handles empty input\n- [ ] Check error cases\n- [ ] Explain the approach',810,140,520,550)];return b;}
 if(id==='useful-slides'){b=convertFormat(b,'slides');const headings=['Context','Problem','Approach','Evidence','Plan','Next step'];b.frames=headings.map((name,n)=>({id:uid(),name,x:80,y:80+n*980,w:1600,h:900}));b.height=6000;b.items=b.frames.flatMap((f,n)=>[text(f.name,f.name,f.x+90,f.y+80,1420,100),text('Main point',n===0?'What does the audience need to know?':n===3?'Place your data, examples or results here.':'One clear point for this slide.',f.x+90,f.y+240,1320,520),text('Speaker notes','Key details to say aloud.',f.x+1700,f.y+120,420,480)]);return b;}
 return b;
}
