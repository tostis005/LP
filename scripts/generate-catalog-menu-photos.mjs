import {readFile,mkdir,writeFile,rename,access} from "node:fs/promises";
import {createHash} from "node:crypto";
import {resolve} from "node:path";
import sharp from "sharp";

// Explicit invocation only. Never calls a paid API during build or page rendering.
const normalize=s=>s.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().trim().replace(/\s+/g," ");
const source=await readFile("lib/demo-city-venues.ts","utf8");
const venues=JSON.parse(source.slice(source.indexOf("=[")+1,source.lastIndexOf(";")));
const manifestPath="lib/catalog-dish-photos.json";
const manifest=JSON.parse(await readFile(manifestPath,"utf8"));
const all=new Map();
for(const venue of venues){
 const items=venue.menuSections?.length?venue.menuSections.flatMap(s=>s.items):(venue.dishes||[]).map(name=>({name}));
 for(const dish of items){if(!dish.photo&&dish.name?.trim()){const key=normalize(dish.name);if(!all.has(key))all.set(key,{name:dish.name,description:dish.description});}}
}
const pending=[];
for(const [key,dish] of all){
 let exists=false;const path=manifest[key];if(path?.startsWith("/catalog/menu/")||path?.startsWith("/brand/noma-menu/"))try{await access(resolve("public",path.slice(1)));exists=true;}catch{}
 if(!exists)pending.push([key,dish]);
}
console.log("Distinct dishes without an original photo:",all.size,"; missing generated assets:",pending.length);
if(process.argv.includes("--dry-run"))process.exit(0);
const limitArg=process.argv.find(a=>a.startsWith("--limit="));
const limit=Number(limitArg?.split("=")[1]||0);
if(!Number.isInteger(limit)||limit<1||limit>1000)throw Error("Set --limit=N explicitly to bound billable image requests.");
if(!process.env.OPENAI_API_KEY)throw Error("OPENAI_API_KEY is required. No image requests were sent.");
await mkdir("public/catalog/menu",{recursive:true});
for(const [key,dish] of pending.slice(0,limit)){
 const id=createHash("sha256").update(key).digest("hex").slice(0,24);
 const relative="/catalog/menu/"+id+".webp";
 const dest=resolve("public",relative.slice(1));
 const response=await fetch("https://api.openai.com/v1/images/generations",{method:"POST",headers:{"Content-Type":"application/json",Authorization:"Bearer "+process.env.OPENAI_API_KEY},body:JSON.stringify({model:"gpt-image-1",size:"1024x1024",quality:"low",n:1,prompt:"Create one realistic illustrative food photograph of the dish named: "+dish.name+(dish.description?". Description: "+dish.description:"")+". Natural appetizing lighting, authentic ingredients, neutral ceramic tableware, close-up with entire serving visible, no text, no branding, no logos, no watermark. Do not depict an actual specific restaurant."}),signal:AbortSignal.timeout(240000)});
 if(!response.ok)throw Error("Image API returned "+response.status+" for "+dish.name+". Previous assets saved.");
 const result=await response.json();const bytes=result.data?.[0]?.b64_json;
 if(!bytes)throw Error("No image returned for "+dish.name);
 await sharp(Buffer.from(bytes,"base64")).resize(640,640,{fit:"cover",withoutEnlargement:true}).webp({quality:88}).toFile(dest+".tmp");
 await rename(dest+".tmp",dest);
 manifest[key]=relative;
 await writeFile(manifestPath+".tmp",JSON.stringify(manifest,null,2)+"\n");
 await rename(manifestPath+".tmp",manifestPath);
 console.log("Saved",dish.name);
}
