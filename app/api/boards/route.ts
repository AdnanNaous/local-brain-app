import { env } from 'cloudflare:workers';
import { getChatGPTUser } from '../../chatgpt-auth';
import { boardSchema } from '../../model';
export const dynamic='force-dynamic';
const json=(data:unknown,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'}});
export async function GET(){
 const user=await getChatGPTUser();if(!user)return json({error:'Sign in to sync your boards.'},401);
 try {const result=await env.DB!.prepare('SELECT document, revision, deleted FROM boards WHERE owner = ? ORDER BY updated_at DESC LIMIT 200').bind(user.userId).all<{document:string;revision:number;deleted:number}>();
 return json({boards:result.results.map(r=>({...JSON.parse(r.document),revision:r.revision,deleted:!!r.deleted}))});}
 catch{return json({error:'Cloud sync is unavailable. Your device copy is safe.'},503);}
}
export async function PUT(request:Request){
 const user=await getChatGPTUser();if(!user)return json({error:'Sign in to sync.'},401);
 if(request.headers.get('sec-fetch-site')==='cross-site')return json({error:'Invalid origin'},403);
 const origin=request.headers.get('origin');if(origin&&origin!==new URL(request.url).origin)return json({error:'Invalid origin'},403);
 if(!request.headers.get('content-type')?.includes('application/json'))return json({error:'JSON required'},415);
 if(Number(request.headers.get('content-length')||0)>1500000)return json({error:'Board too large'},413);
 const reader=request.body?.getReader();if(!reader)return json({error:'Board required'},400);let raw='',bytes=0;const decoder=new TextDecoder();try{for(;;){const chunk=await reader.read();if(chunk.done)break;bytes+=chunk.value.length;if(bytes>1500000){await reader.cancel();return json({error:'Board too large'},413);}raw+=decoder.decode(chunk.value,{stream:true});}raw+=decoder.decode();}catch{return json({error:'Board upload interrupted'},400);}
 let parsed;try {parsed=boardSchema.safeParse(JSON.parse(raw));}catch{return json({error:'Invalid board'},400);}
 if(!parsed.success)return json({error:'Invalid board data'},400);
 const board=parsed.data;const body=JSON.stringify({...board,updatedAt:Date.now()});
 try {
 let result;
 if(board.revision===0){
 const count=await env.DB!.prepare('SELECT count(*) AS total FROM boards WHERE owner = ?').bind(user.userId).first<{total:number}>();
 if((count?.total||0)>=200)return json({error:'Cloud board limit reached. Existing boards can still be edited.'},422);
 result=await env.DB!.prepare('INSERT INTO boards (owner,id,document,revision,updated_at,deleted) VALUES (?,?,?,1,?,?) ON CONFLICT(owner,id) DO NOTHING').bind(user.userId,board.id,body,Date.now(),board.deleted?1:0).run();
 }else result=await env.DB!.prepare('UPDATE boards SET document = ?, revision = revision + 1, updated_at = ?, deleted = ? WHERE owner = ? AND id = ? AND revision = ?').bind(body,Date.now(),board.deleted?1:0,user.userId,board.id,board.revision).run();
 if(!result.meta.changes){const current=await env.DB!.prepare('SELECT document,revision,deleted FROM boards WHERE owner = ? AND id = ?').bind(user.userId,board.id).first<{document:string;revision:number;deleted:number}>();return json({error:'Conflict',current:current?{...JSON.parse(current.document),revision:current.revision,deleted:!!current.deleted}:null},409);}
 return json({revision:board.revision+1});
 }catch{return json({error:'Sync paused. Your device copy is safe.'},503);}
}
