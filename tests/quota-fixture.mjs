import fs from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';
import {DatabaseSync} from 'node:sqlite';
export function quotaFixture(bucket,objects=new Map()){
 const sql=new DatabaseSync(':memory:');sql.exec(fs.readFileSync('drizzle/0001_storage_quotas.sql','utf8'));
 const db={prepare(query){let values=[];return {bind(...args){values=args;return this;},async run(){return {meta:{changes:Number(sql.prepare(query).run(...values).changes)}};},async first(){return sql.prepare(query).get(...values)||null;},async all(){return {results:sql.prepare(query).all(...values)}}};}};
 const wrapped={...bucket,async list({prefix}){return {objects:[...objects].filter(([k])=>k.startsWith(prefix)).map(([key,v])=>({key,size:v.size||v.bytes?.length||v.count||0})),truncated:false};},async delete(key){if(bucket.delete)await bucket.delete(key);else objects.delete(key);}};
 const exports={};vm.runInNewContext(ts.transpileModule(fs.readFileSync('app/api/storage-quota.ts','utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText,{exports,require:()=>({env:{DB:db,BUCKET:wrapped}}),crypto:globalThis.crypto,Date});return {...exports,sql};
}
