export const clampZoom=(zoom:number)=>Math.max(.01,Math.min(4,zoom));
export function zoomAnchor(scroll:number,world:number,before:number,after:number,pan=0){return Math.max(0,scroll+world*(after-before)-pan);}
export function inkBounds(points:number[][],size:number){let x=Infinity,y=Infinity,right=-Infinity,bottom=-Infinity;for(const p of points){x=Math.min(x,p[0]);y=Math.min(y,p[1]);right=Math.max(right,p[0]);bottom=Math.max(bottom,p[1]);}if(!points.length)x=y=right=bottom=0;const margin=size/2+4;return {x:x-margin,y:y-margin,w:Math.max(1,right-x+2*margin),h:Math.max(1,bottom-y+2*margin)};}
