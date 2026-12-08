import {contrastColor} from './block-style';
import type {CSSProperties} from 'react';
import type {Item} from './model';
export function objectFrameStyle(i:Item):CSSProperties{return {border:i.frameStyle==='none'?'0 solid transparent':i.frameStyle?`${i.frameWidth??1}px ${i.frameStyle==='sketch'?'double':i.frameStyle} ${i.frameColor||i.color}`:undefined,outline:i.frameStyle==='sketch'?`1px dashed ${i.frameColor||i.color}`:undefined,outlineOffset:i.frameStyle==='sketch'?3:undefined,boxShadow:i.shadow?`0 ${Math.round(i.shadow/3)}px ${i.shadow}px #00000030`:undefined,borderRadius:i.corner??undefined,...({'--object-radius':(i.corner||0)+'px','--panel':i.background,'--ink':i.color==='#252925'?(i.background?contrastColor(i.background):undefined):i.color} as CSSProperties)};}
