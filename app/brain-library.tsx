'use client';
import {useDeferredValue,useMemo,useState,useEffect} from 'react';
import {Trash2,BookOpen,PenLine,Search,Star,ArrowUpRight,Clock,LayoutTemplate,Wrench,Upload,FileText,Table2,Workflow,Plus} from 'lucide-react';
import type {Board} from './model';
export const hasNotes=(b:Board)=>b.items.some(i=>i.surface==='notes')||b.category==='note'||b.category==='journal';
export const hasCanvas=(b:Board)=>b.items.some(i=>i.surface!=='notes')||!['note','journal'].includes(b.category||'workspace');
const indexedContent = new WeakMap<Board, string>();

function matchesQuery(board: Board, query: string) {
  let content = indexedContent.get(board);
  if (content === undefined) {
    content = [
      board.title, ...(board.tags ?? []),
      ...board.items.flatMap(item => [item.title || '', item.text, item.url || '', item.sheet || '']),
    ].join(' ').toLocaleLowerCase();
    indexedContent.set(board, content);
  }
  return content.includes(query);
}

export function searchBoards(boards: Board[], query: string, category = 'all', tag = '') {
  const normalized = query.trim().toLocaleLowerCase();
  return boards.filter(board => {
    if (board.deleted) return false;
    const inCategory = category === 'all' || (category === 'favorites' && board.favorite) ||
      (category === 'canvas' && hasCanvas(board)) || (category === 'notes' && hasNotes(board)) ||
      board.category === category;
    return inCategory && (!tag || board.tags?.includes(tag) || board.category === tag) &&
      (!normalized || matchesQuery(board, normalized));
  }).sort((a, b) => Number(!!b.favorite) - Number(!!a.favorite) || b.updatedAt - a.updatedAt);
}
type Props={boards:Board[];onOpen:(id:string,view:'canvas'|'pages')=>void;onFavorite:(b:Board)=>void;onCreate:()=>void;onNewNote:()=>void;onImport:()=>void;onBackup:()=>void;onUtilities:()=>void;onTemplates:()=>void;onJournal:()=>void;onDelete:(id:string)=>void;tagColors?:Record<string,string>;category:string;onCategory:(s:string)=>void};
export default function BrainLibrary(p:Props){
 const [q,setQ]=useState(''),[tag,setTag]=useState(''),[shown,setShown]=useState(80);useEffect(()=>setShown(80),[q,tag,p.category]);
 const deferredQuery=useDeferredValue(q);
 const results=useMemo(()=>searchBoards(p.boards,deferredQuery,p.category==='favorites'?'favorites':'all',tag),[p.boards,deferredQuery,p.category,tag]),tags=useMemo(()=>[...new Set(p.boards.filter(b=>!b.deleted).flatMap(b=>b.tags||[]))].sort(),[p.boards]);
 return <div className="brain-library canvas-home"><section className="canvas-home-heading"><h1>A little room to think.</h1><p>Write notes, sketch ideas and bring your files together.</p><HomeInk/><div className="canvas-home-actions"><button className="primary-button" aria-label="New canvas" onClick={p.onCreate}><Plus size={18}/>New canvas</button><button onClick={p.onTemplates}><LayoutTemplate size={17}/>Templates</button><button onClick={p.onImport}><Upload size={17}/>Import</button><button onClick={p.onUtilities}><Wrench size={17}/>All tools</button></div></section><section className="home-library"><div className="library-heading"><h2>Your canvases</h2><label className="brain-search"><Search size={18}/><input aria-label="Search your brain" value={q} onChange={e=>setQ(e.target.value)} placeholder="Find anything in your canvases…"/></label></div><div className="library-filters">{['all','favorites'].map(c=><button key={c} aria-pressed={p.category===c} onClick={()=>p.onCategory(c)}>{c==='all'?<LayoutTemplate size={15}/>:<Star size={15}/>}<span>{c==='all'?'Recent':'Favorites'}</span></button>)}{tags.length>0&&<select aria-label="Filter canvases by tag" value={tag} onChange={e=>setTag(e.target.value)}><option value="">All tags</option>{tags.map(t=><option key={t} value={t}>{t}</option>)}</select>}</div><div className="library-count">{results.length} {results.length===1?'canvas':'canvases'}</div><div className="library-list">{results.slice(0,shown).map(b=>{const Icon=b.layoutMode==='flow'||b.edges?.length?Workflow:b.items.some(i=>i.type==='table')?Table2:b.layoutMode==='document'||hasNotes(b)?FileText:PenLine;return <article className="library-row" key={b.id}><button className="canvas-open-hit" aria-label={'Open canvas '+b.title} onClick={()=>p.onOpen(b.id,'canvas')}/><button className="library-star" aria-label={'Favorite '+b.title} aria-pressed={!!b.favorite} onClick={()=>p.onFavorite(b)}><Star size={16} fill={b.favorite?'currentColor':'none'}/></button><div className="canvas-row-icon"><Icon size={20}/></div><div className="library-row-content"><h2>{b.title}</h2><p>{b.items.find(i=>i.type==='text')?.text.replace(/[#*\[\]<>]/g,'').slice(0,100)||'A space for your next idea.'}</p><div className="library-meta"><span>{b.items.length} blocks</span>{(b.tags||[]).slice(0,3).map(t=><button key={t} onClick={()=>setTag(t)}>#{t}</button>)}</div></div><time className="canvas-updated" dateTime={new Date(b.updatedAt).toISOString()}>{new Date(b.updatedAt).toLocaleDateString(undefined,{month:'short',day:'numeric'})}</time><div className="library-row-actions"><span aria-hidden="true"><ArrowUpRight size={18}/></span><button className="library-delete" aria-label={'Delete workspace '+b.title} onClick={()=>p.onDelete(b.id)}><Trash2 size={16}/></button></div></article>;})}</div>{results.length>shown&&<button className="library-more" onClick={()=>setShown(n=>n+80)}>Show more workspaces · {results.length-shown} remaining</button>}{!results.length&&<div className="library-empty"><h2>{q?'No matches':'Your next idea starts here.'}</h2><p>{q?'Try another phrase or clear the tag filter.':'Create a canvas, import a file, or try a template.'}</p></div>}</section></div>;
}

function HomeInk() {
  return <svg className="home-ink" viewBox="0 0 252 162" fill="none" aria-hidden="true">
    <defs><pattern id="home-ink-dots" width="10" height="10" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1" fill="currentColor" /></pattern></defs>
    <rect width="252" height="162" fill="url(#home-ink-dots)" />
    <path className="home-ink-connector" pathLength="1" d="M99 56c28 0 17 36 44 36m-46 13c26 0 22-13 46-13" stroke="var(--muted)" />
    <g fill="var(--paper)" stroke="var(--muted)"><rect x="32" y="31" width="67" height="49" rx="3" /><rect x="48" y="88" width="49" height="35" rx="3" /><rect x="143" y="64" width="77" height="56" rx="3" /></g>
    <path d="M44 46h30m-30 9h39m-39 9h23m15 38H61m23 8H61m96-18 12-11 14 14 12-8 12 12" stroke="var(--muted)" strokeLinecap="round" />
  </svg>;
}
