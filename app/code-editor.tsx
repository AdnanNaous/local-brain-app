'use client';
import {useEffect,useRef} from 'react';
import {EditorState,Compartment} from '@codemirror/state';
import {EditorView,keymap,lineNumbers,highlightActiveLine,highlightActiveLineGutter,drawSelection} from '@codemirror/view';
import {defaultKeymap,history,historyKeymap,indentWithTab,indentMore,indentLess,undo,redo} from '@codemirror/commands';
import {defaultHighlightStyle,syntaxHighlighting,bracketMatching,indentOnInput,foldGutter,foldKeymap,indentUnit} from '@codemirror/language';
import {searchKeymap,openSearchPanel,highlightSelectionMatches} from '@codemirror/search';
import {closeBrackets,closeBracketsKeymap,autocompletion,completionKeymap} from '@codemirror/autocomplete';
import {java} from '@codemirror/lang-java';
import {javascript} from '@codemirror/lang-javascript';
import {python} from '@codemirror/lang-python';
import {sql} from '@codemirror/lang-sql';
import {html} from '@codemirror/lang-html';
import {css} from '@codemirror/lang-css';
export type CodeAction='indent'|'outdent'|'find'|'undo'|'redo';
const languageOf=(name:string)=>name==='Java'?java():name==='JavaScript'?javascript():name==='TypeScript'?javascript({typescript:true}):name==='Python'?python():name==='SQL'?sql():name==='HTML'?html():name==='CSS'?css():[];
export default function CodeEditor({value,language,onChange,action,fontSize=16}:{value:string;language:string;onChange:(value:string)=>void;action:{name:CodeAction;tick:number}|null;fontSize?:number}){
 const parent=useRef<HTMLDivElement>(null),editor=useRef<EditorView|null>(null),callback=useRef(onChange),languageSlot=useRef(new Compartment());callback.current=onChange;
 useEffect(()=>{if(!parent.current)return;const view=new EditorView({parent:parent.current,state:EditorState.create({doc:value,extensions:[lineNumbers(),highlightActiveLineGutter(),history(),drawSelection(),highlightActiveLine(),foldGutter(),indentOnInput(),indentUnit.of('    '),bracketMatching(),closeBrackets(),autocompletion(),syntaxHighlighting(defaultHighlightStyle),highlightSelectionMatches(),EditorState.tabSize.of(4),EditorView.lineWrapping,languageSlot.current.of(languageOf(language)),EditorView.contentAttributes.of({'aria-label':'Code editor',spellcheck:'false'}),keymap.of([indentWithTab,...closeBracketsKeymap,...defaultKeymap,...historyKeymap,...searchKeymap,...foldKeymap,...completionKeymap]),EditorView.updateListener.of(update=>{if(update.docChanged)callback.current(update.state.doc.toString().slice(0,40000));}),EditorView.theme({'&':{height:'100%',fontSize:'15px',color:'var(--ink)',backgroundColor:'var(--editor-bg)'},'.cm-scroller':{fontFamily:'Consolas, monospace',overflow:'auto'},'.cm-content':{padding:'16px 0',caretColor:'var(--ink)'},'.cm-gutters':{backgroundColor:'var(--editor-bg)',color:'var(--muted)',borderColor:'var(--line)'},'.cm-activeLine,.cm-activeLineGutter':{backgroundColor:'var(--active-line)'},'&.cm-focused .cm-selectionBackground,.cm-selectionBackground':{backgroundColor:'var(--selection)'},'.cm-cursor':{borderLeftColor:'var(--ink)'},'.cm-panels':{backgroundColor:'var(--panel)',color:'var(--ink)'},'.cm-searchMatch':{backgroundColor:'#cfad5050'},'.cm-tooltip':{backgroundColor:'var(--panel)',color:'var(--ink)',borderColor:'var(--line)'}})]})});editor.current=view;view.focus();return()=>{view.destroy();editor.current=null;};},[]);
 useEffect(()=>{const v=editor.current;if(v&&v.state.doc.toString()!==value)v.dispatch({changes:{from:0,to:v.state.doc.length,insert:value}});},[value]);
 useEffect(()=>{editor.current?.dispatch({effects:languageSlot.current.reconfigure(languageOf(language))});},[language]);
 useEffect(()=>{const v=editor.current;if(!v||!action)return;({indent:indentMore,outdent:indentLess,find:openSearchPanel,undo,redo}[action.name])(v);v.focus();},[action]);
 return <div className="codemirror-host" style={{'--editor-font-size':`${fontSize}px`} as React.CSSProperties} ref={parent}/>;
}
