import {Document,Packer,Paragraph,TextRun,ImageRun,HeadingLevel} from 'docx';
export type ExportPage={data:Uint8Array;width:number;height:number};
export async function wordDocument(title:string,pages:ExportPage[]){
 const doc=new Document({creator:'Boarder Agent',title,styles:{default:{document:{run:{font:'Arial',size:20,color:'000000'},paragraph:{spacing:{after:0}}}},paragraphStyles:[{id:'Title',name:'Title',basedOn:'Normal',next:'Normal',run:{font:'Arial',size:22,bold:true,color:'000000'},paragraph:{spacing:{after:120}}}]},sections:pages.map((p,index)=>({properties:{page:{size:{width:11906,height:16838},margin:{top:680,bottom:680,left:680,right:680}}},children:[new Paragraph({heading:HeadingLevel.TITLE,children:[new TextRun(index===0?title.slice(0,120):`Board page ${index+1}`)]}),new Paragraph({spacing:{before:0,after:0,line:240},children:[new ImageRun({type:'png',data:p.data,transformation:{width:650,height:Math.round(650*p.height/p.width)},altText:{title,description:`Board page ${index+1}`,name:`Board page ${index+1}`}})]})]}))});
 return Packer.toBlob(doc);
}
