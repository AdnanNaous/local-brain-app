'use client';
import {useCallback,useEffect,useRef,useState} from 'react';
import {Board,boardSchema,newBoard,uid} from './model';
import {syncImage} from './image-store';
import {readLibrary,writeLibrary} from './library-store';
import {syncAsset} from './asset-store';
import {saveRecovery} from './personal-backups';
export function useSync(userId:string|undefined,notice:(message:string)=>void){
 const [boards,setBoards]=useState<Board[]>([]),[ready,setReady]=useState(false),[status,setStatus]=useState('Loading'),[syncError,setSyncError]=useState('');
 const current=useRef<Board[]>([]),dirty=useRef(new Map<string,number>()),counter=useRef(0),busy=useRef(false),initialized=useRef(false),storageFailed=useRef(false);
 const durable=useRef(-1);
 const key='boarder-agent-v1-'+(userId||'guest');
 const persist=useCallback(()=>{const saveVersion=counter.current;const data={boards:current.current,pending:[...dirty.current.keys()],savedAt:Date.now()};let fallback=false,large=false;try{const json=JSON.stringify(data);if(json.length<2500000){localStorage.setItem(key,json);fallback=true;}else large=true;}catch{}return writeLibrary(key,data).then(()=>{storageFailed.current=false;durable.current=Math.max(durable.current,saveVersion);void saveRecovery(data.boards,userId||'guest').catch(()=>{});if(large)try{localStorage.removeItem(key);}catch{}if(!userId&&saveVersion===counter.current)setStatus('Saved on device');return true;}).catch(()=>{storageFailed.current=!fallback;if(fallback)durable.current=Math.max(durable.current,saveVersion);if(!fallback){setStatus('Device storage full');notice('Workspace save failed. Export a complete backup before closing.');}else if(!userId&&saveVersion===counter.current)setStatus('Saved on device');return fallback;});},[key,notice,userId]);
 const saveTimer=useRef<ReturnType<typeof setTimeout>|null>(null);
 const persistSoon=useCallback(()=>{if(saveTimer.current)clearTimeout(saveTimer.current);saveTimer.current=setTimeout(()=>{saveTimer.current=null;persist();},250);return !storageFailed.current;},[persist]);
 useEffect(()=>{const finalSave=()=>{if(!initialized.current)return;if(saveTimer.current)clearTimeout(saveTimer.current);persist();};const leaving=(e:BeforeUnloadEvent)=>{finalSave();if(durable.current<counter.current&&initialized.current){e.preventDefault();e.returnValue='';}};window.addEventListener('beforeunload',leaving);window.addEventListener('pagehide',finalSave);document.addEventListener('visibilitychange',finalSave);return()=>{window.removeEventListener('beforeunload',leaving);window.removeEventListener('pagehide',finalSave);document.removeEventListener('visibilitychange',finalSave);if(saveTimer.current)clearTimeout(saveTimer.current);};},[persist]);
 const putState=useCallback((value:Board[])=>{current.current=value;setBoards(value);return persistSoon();},[persistSoon]);
 const edit=useCallback((b:Board)=>{b={...b,items:b.items.map(i=>i.surface?i:{...i,surface:'canvas'})};dirty.current.set(b.id,++counter.current);putState([...current.current.filter(x=>x.id!==b.id),{...b,updatedAt:Date.now()}]);setStatus(storageFailed.current?'Device storage full':userId?'Saving…':'Saving on device…');},[putState,userId]);
 const flush=useCallback(async()=>{
 if(!initialized.current)return;await persist();if(!userId||busy.current)return;
 busy.current=true;
 try{
 for(const [id,stamp] of [...dirty.current]){
 const board=current.current.find(b=>b.id===id);if(!board){dirty.current.delete(id);continue;}
 setStatus('Syncing…');
 if(!board.deleted)for(const id of new Set(board.items.filter(i=>i.assetId).map(i=>i.assetId!)))await syncAsset(id,userId);
 if(!board.deleted)for(const i of board.items)if(i.type==='image'&&i.imageId)await syncImage(i.imageId,userId);
 const response=await fetch('/api/boards',{signal:AbortSignal.timeout(10000),method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify(board)});
 const data=await response.json() as {current?:Board;revision:number;error?:string};
 if(response.status===409){
 const local=current.current.find(b=>b.id===id)!;dirty.current.delete(id);
 const rescued={...local,id:uid(),title:local.title+' (device copy)',revision:0,deleted:false};
 const replacement=current.current.filter(b=>b.id!==id);
 if(data.current)replacement.push(data.current);
 if(!local.deleted){replacement.push(rescued);dirty.current.set(rescued.id,++counter.current);}
 putState(replacement);notice(local.deleted?'Another device changed this board. Removal was canceled.':'Another device changed this board. Both copies were kept.');continue;
 }
 if(!response.ok)throw new Error(data.error||'Sync paused');
 if(dirty.current.get(id)===stamp)dirty.current.delete(id);
 putState(current.current.map(b=>b.id===id?{...b,revision:data.revision}:b));
 }
 setSyncError('');setStatus(dirty.current.size?'Saving…':'Synced');
 }catch(error){setSyncError(error instanceof Error?error.message:'Check your connection and try again.');setStatus('Sync paused');if(error instanceof Error&&error.message.includes('limit'))notice(error.message);}
 finally{busy.current=false;persist();}
 },[userId,putState,persist,notice]);
 useEffect(()=>{
 const migrate=(b:Board):Board=>['note','journal'].includes(b.category||'')&&b.items.some(i=>!i.surface)?{...b,items:b.items.map(i=>i.surface?i:{...i,surface:'notes'})}:b;let stopped=false;let loaded:Board[]=[],loadedAt=0;
 try{const data=JSON.parse(localStorage.getItem(key)||'null');if(data){loadedAt=data.savedAt||0;loaded=(data.boards||[]).filter((b:unknown)=>boardSchema.safeParse(b).success).map(migrate);for(const id of data.pending||[])dirty.current.set(id,++counter.current);}}catch{}
 current.current=loaded;setBoards(loaded);
 async function initial(){
 try{const saved=await readLibrary(key);if(saved&&(saved.savedAt||0)>=loadedAt){loaded=saved.boards.filter(b=>boardSchema.safeParse(b).success).map(migrate);dirty.current.clear();for(const id of saved.pending||[])dirty.current.set(id,++counter.current);}}catch{}
 if(stopped)return;
 if(userId){try{
 const response=await fetch('/api/boards',{cache:'no-store',signal:AbortSignal.timeout(8000)});if(!response.ok)throw new Error();
 const data=await response.json() as {boards:Board[]};if(stopped)return;
 const remote:Board[]=data.boards.filter((b:unknown)=>boardSchema.safeParse(b).success).map(migrate);
 const merged=new Map(loaded.map(b=>[b.id,b]));for(const b of remote){if(!dirty.current.has(b.id))merged.set(b.id,b);}
 loaded=[...merged.values()];setStatus('Synced');
 }catch{setStatus('Sync paused');}}
 if(stopped)return;
 if(!loaded.some(b=>!b.deleted)){const b=newBoard('My first board');loaded.push(b);dirty.current.set(b.id,++counter.current);}
 putState(loaded);initialized.current=true;setReady(true);if(!userId)setStatus(storageFailed.current?'Device storage full':'Saved on device');else await flush();
 }
 initial();return()=>{stopped=true;};
 },[key,userId,putState,flush]);
 useEffect(()=>{if(!ready)return;const timer=setTimeout(flush,1000);return()=>clearTimeout(timer);},[boards,ready,flush]);
 useEffect(()=>{
 if(!ready||!userId)return;
 const refresh=async()=>{
 await flush();if(busy.current||document.hidden)return;
 try{const r=await fetch('/api/boards',{cache:'no-store',signal:AbortSignal.timeout(8000)});if(!r.ok)return;const data=await r.json() as {boards:Board[]};
 const merged=new Map(current.current.map(b=>[b.id,b]));let changed=false;
 for(const b of data.boards){if(!boardSchema.safeParse(b).success||dirty.current.has(b.id))continue;const local=merged.get(b.id);if(!local||local.revision<b.revision){merged.set(b.id,b);changed=true;}}
 if(changed)putState([...merged.values()]);
 }catch{}
 };
 const timer=setInterval(refresh,15000);window.addEventListener('online',refresh);window.addEventListener('focus',refresh);
 return()=>{clearInterval(timer);window.removeEventListener('online',refresh);window.removeEventListener('focus',refresh);};
 },[ready,userId,flush,putState]);
 const preview=useCallback((board:Board)=>setBoards(current.current.map(b=>b.id===board.id?board:b)),[]);
 return {saveOnDevice:persist,boards,ready,status,syncError,edit,preview,flush};
}
