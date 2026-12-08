import {mathjax} from 'mathjax-full/js/mathjax.js';
import {TeX} from 'mathjax-full/js/input/tex.js';
import {SVG} from 'mathjax-full/js/output/svg.js';
import {liteAdaptor} from 'mathjax-full/js/adaptors/liteAdaptor.js';
import {RegisterHTMLHandler} from 'mathjax-full/js/handlers/html.js';
import 'mathjax-full/js/input/tex/ams/AmsConfiguration.js';
import 'mathjax-full/js/input/tex/newcommand/NewcommandConfiguration.js';
const adaptor=liteAdaptor();RegisterHTMLHandler(adaptor);
const document=mathjax.document('',{InputJax:new TeX({packages:['base','ams','newcommand'],maxMacros:400,maxBuffer:10000}),OutputJax:new SVG({fontCache:'none'})});
export function renderEquation(source:string){
 if(source.length>8000)return {svg:'',width:0,height:0,error:'Keep this equation under 8,000 characters.'};
 if(/\\(?:require|href|url|html\w*|style|class|cssId|includegraphics)\b/i.test(source))return {svg:'',width:0,height:0,error:'Use math notation only; links and HTML are not supported.'};
 try{
 const node=document.convert(source.trim()||'\\square',{display:true,em:26,ex:13,containerWidth:1000});
 const html=adaptor.outerHTML(node),svg=html.slice(html.indexOf('<svg'),html.lastIndexOf('</svg>')+6);
 const width=Number(svg.match(/width="([\d.]+)ex"/)?.[1]||10)*13,height=Number(svg.match(/height="([\d.]+)ex"/)?.[1]||3)*13;
 return {svg,width,height,error:svg.includes('data-mml-node="merror"')?'Check the equation syntax.':''};
 }catch{return {svg:'',width:0,height:0,error:'Check the equation syntax.'};}
}
