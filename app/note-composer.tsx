'use client';
import {lazy,Suspense} from 'react';
import type {Editor} from '@tiptap/react';
import type {Item} from './model';
const RichWriting=lazy(()=>import('./rich-writing'));
export default function NoteComposer(p:{item:Item;onChange:(p:Partial<Item>)=>void;dark?:boolean;compact?:boolean;onEditor?:(editor:Editor|null)=>void}){return <Suspense fallback={<p className="writing-loading">Opening writing tools…</p>}><RichWriting {...p}/></Suspense>;}
