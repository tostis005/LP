// Prepare local, optimized, licensed photographs for the internal example cards.
// A failed CDN request never breaks the build: the original SVG is retained.
import {readFile,mkdir,writeFile,access} from "node:fs/promises";
import sharp from "sharp";
const manifest=JSON.parse(await readFile(new URL("../lib/showcase-photos.json",import.meta.url),"utf8"));
const dir=new URL("../public/brand/card-photos/",import.meta.url);
await mkdir(dir,{recursive:true});
await Promise.all(Object.entries(manifest).map(async ([slug,photo])=>{
 try{
  // The approved Café Noma image is a versioned local asset, not a CDN replacement.
  if(slug==="cafe-noma-latte"){
   await access(new URL(slug+".webp",dir));
   console.log("Showcase photo ready (approved local asset):",slug);
   return;
  }
  const response=await fetch(photo.source,{signal:AbortSignal.timeout(15000),redirect:"error"});
  if(!response.ok||!response.headers.get("content-type")?.startsWith("image/"))throw Error("Invalid photo response "+response.status);
  const input=Buffer.from(await response.arrayBuffer());
  if(input.length>8*1024*1024)throw Error("Photo too large");
  const output=await sharp(input).resize(1000,600,{fit:"cover",position:"attention"}).webp({quality:84}).toBuffer();
  await writeFile(new URL(slug+".webp",dir),output);
  console.log("Showcase photo ready:",slug);
 }catch(error){console.warn("Showcase photo unavailable; using original card:",slug,error.message)}
}));
