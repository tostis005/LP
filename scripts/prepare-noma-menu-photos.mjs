// Original AI-generated reference photographs for the internal Café Noma demo.
// The source is a 6 x 4 contact sheet, in menu order. The last two cells are unused.
import {mkdir} from "node:fs/promises";
import sharp from "sharp";
const source=new URL("./assets/noma-menu-sheet.png",import.meta.url);
const dir=new URL("../public/brand/noma-menu/",import.meta.url);
await mkdir(dir,{recursive:true});
const input=await sharp(source.pathname).metadata();
if(input.width!==1536||input.height!==1024)throw Error("Unexpected Noma photo sheet dimensions");
for(let index=0;index<22;index++){
 const id=String(index+1).padStart(2,"0");
 await sharp(source.pathname).extract({left:(index%6)*256,top:Math.floor(index/6)*256,width:256,height:256})
  .webp({quality:84}).toFile(new URL(id+".webp",dir).pathname);
}
console.log("22 Café Noma demo menu photos ready");
