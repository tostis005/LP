// Prepare local WebP artwork and responsive variants from the exact same photograph.
import {readFile,mkdir,writeFile} from "node:fs/promises";
import sharp from "sharp";
const manifest=JSON.parse(await readFile(new URL("../lib/showcase-photos.json",import.meta.url),"utf8"));
const dir=new URL("../public/brand/card-photos/",import.meta.url);
await mkdir(dir,{recursive:true});
const widths=[360,540,720,960];
await Promise.all(Object.entries(manifest).map(async ([slug,photo])=>{
 const file=new URL(slug+".webp",dir);
 try{
  let original;
  // The approved Café Noma image is a versioned local asset.
  if(photo.local){
   const input=await readFile(new URL("../"+photo.local,import.meta.url));
   original=await sharp(input).rotate().resize(1440,908,{fit:"cover",position:"centre",withoutEnlargement:true}).webp({quality:89}).toBuffer();
   await writeFile(file,original);
  }else if(slug==="cafe-noma-latte")original=await readFile(file);
  else{
   try{
    const response=await fetch(photo.source,{signal:AbortSignal.timeout(15000),redirect:"error"});
    if(!response.ok||!response.headers.get("content-type")?.startsWith("image/"))throw Error("Invalid photo response "+response.status);
    const input=Buffer.from(await response.arrayBuffer());
    if(input.length>8*1024*1024)throw Error("Photo too large");
    original=await sharp(input).resize(1000,600,{fit:"cover",position:"attention"}).webp({quality:84}).toBuffer();
    await writeFile(file,original);
   }catch(error){original=await readFile(file);}
  }
  await Promise.all(widths.map(async width=>{
   const output=await sharp(original).resize({width,withoutEnlargement:true}).webp({quality:width<=540?73:80}).toBuffer();
   await writeFile(new URL(slug+"-w"+width+".webp",dir),output);
  }));
  console.log("Showcase photo variants ready:",slug);
 }catch(error){console.warn("Showcase photo unavailable; fallback only on image error:",slug,error.message);if(slug==="cafe-noma-latte"||photo.local)throw error;}
}));
