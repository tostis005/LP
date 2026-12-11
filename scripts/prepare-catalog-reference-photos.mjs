import {mkdir} from "node:fs/promises";
import sharp from "sharp";
const names=["carne","pollo","pescado","mariscos","sandwich","pan","torta","brownie","refresco","batido","cerveza","mojito","bao","fideos","sopa","entradas"];
const source=new URL("./assets/catalog-reference-sheet.webp",import.meta.url);
const dir=new URL("../public/catalog/reference/",import.meta.url);
await mkdir(dir,{recursive:true});
const info=await sharp(source.pathname).metadata();
if(info.width!==192||info.height!==192)throw Error("Invalid catalogue reference sheet");
for(let i=0;i<names.length;i++){
 await sharp(source.pathname).extract({left:(i%4)*48,top:Math.floor(i/4)*48,width:48,height:48}).webp({quality:90}).toFile(new URL(names[i]+".webp",dir).pathname);
}
console.log("16 local catalogue reference thumbnails ready");
