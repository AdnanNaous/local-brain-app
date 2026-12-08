import type {Item} from './model';
import {uid} from './model';
export const utilityCatalog=[
 {id:'counter',name:'Tally counter',description:'Count practice attempts, repetitions or ideas'},
 {id:'randomizer',name:'Dice & random choice',description:'Roll a die to choose a task or start an activity'},
 {id:'breathing',name:'Breathing break',description:'A quiet guided pause between study sessions'},
 {id:'recorder',name:'Voice recorder',description:'Record a voice message onto your board'},
 {id:'calculator',name:'Scientific calculator',description:'Fractions, trig, matrices, statistics and graphs'},
 {id:'timer',name:'Focus timer',description:'Pomodoro and breaks that keep running'},
 {id:'stopwatch',name:'Stopwatch',description:'Time a study session or practice'},
 {id:'converter',name:'Unit converter',description:'Length, weight, temperature and time'},
 {id:'search',name:'Web search',description:'Google, DuckDuckGo, Bing and Scholar'},
 {id:'flashcards',name:'Flashcards',description:'Question cards, recall practice and review progress'},
 {id:'planner',name:'Study planner',description:'Tasks, due dates and daily progress'},
 {id:'grades',name:'Grade calculator',description:'Weighted scores across your assessments'},
 {id:'reading',name:'Reading goal',description:'Track pages read and your remaining goal'},
] as const;
export type UtilityKind=typeof utilityCatalog[number]['id'];
export const utilityName=(id?:Item['utility'])=>utilityCatalog.find(t=>t.id===id)?.name||(id==='ocr'?'Archived extraction':'Tool');
export function utilityItem(kind:UtilityKind,x:number,y:number):Item{return {id:uid(),type:'utility',utility:kind,x,y,w:380,h:kind==='calculator'?570:kind==='flashcards'||kind==='planner'||kind==='grades'?480:340,text:'',title:utilityName(kind),size:16,color:'#252925',points:[],highlight:false,language:'text',utilityState:{}};}
export function utilitySummary(item:Item){const s=item.utilityState||{};return item.utility==='counter'?String(s.count||0)+' counted':item.utility==='randomizer'?'Choice '+(s.roll||'not rolled'):item.utility==='breathing'?s.breathingStarted?'Breathing break running':'Ready for a break':item.utility==='calculator'?[s.expression,s.result].filter(Boolean).join(' = ')||'Ready to calculate':item.utility==='timer'&&s.end?'Focus session ends '+new Date(s.end).toLocaleTimeString():item.utility==='ocr'?s.extracted||'Choose a photo to extract text':item.utility==='search'?s.query||'Search a topic':item.utility==='converter'?String(s.value??1)+' '+(s.unit||'km-mi'):item.utility==='stopwatch'?Math.floor((s.elapsed||0)/1000)+' seconds':'Ready';}
