import {readFile,mkdir,writeFile,readdir} from "node:fs/promises";
import {resolve,join} from "node:path";
import {createHash} from "node:crypto";
import sharp from "sharp";

// Audit committed catalogue sources only. No user-provided URL is fetched by this build.
const root=process.cwd(),pub=resolve(root,"public"),out=join(pub,"catalog","quality");
await mkdir(out,{recursive:true});
const dir=resolve(root,"db/migrations");
const names=await readdir(dir);
async function data(suffix){const name=names.find(n=>n.endsWith(suffix));if(!name)return null;return JSON.parse((await readFile(join(dir,name),"utf8")).split("$data$")[1]);}
const seed=await data("_unify_business_directory.sql");
if(!Array.isArray(seed))throw Error("Missing native catalogue");
const caracas=await data("_caracas_catalog_completion.sql")||[];
const arturos=await data("_arturos_caracas_franchise.sql");
const monterrey=JSON.parse(await readFile(resolve(root,"assets/monterrey-card-art/manifest.json"),"utf8"));
const franchiseCovers=JSON.parse(await readFile(resolve(root,"lib/franchise-card-photos.json"),"utf8"));
const venues=seed.map(v=>({slug:v.slug,cover:v.card_photo_url,gallery:v.profile?.gallery||[],sources:[v.card_photo_url,monterrey[v.slug]].filter(Boolean)}));
for(const p of caracas){const v=venues.find(v=>v.slug===p.slug);if(v){v.sources.push(p.cover);v.gallery.push(...p.gallery);}}
if(arturos)venues.push({slug:"showcase-arturos",cover:arturos.profile.gallery[2].url,gallery:arturos.profile.gallery,sources:[arturos.profile.gallery[2].url]});
for(const v of venues){
 const selected=franchiseCovers[v.slug];
 if(selected){v.cover=selected.primary;v.sources.push(selected.primary,...selected.alternates);}
}
const urls=[...new Set(venues.flatMap(v=>[...v.sources,...v.gallery.map(p=>p.url)]).filter(u=>typeof u==="string"&&(/^https:\/\//.test(u)||/^\/(catalog|brand)\//.test(u))))];
const images={},cards={},dimensions={},results={};
const timeout=Number(process.env.PHOTO_AUDIT_TIMEOUT_MS||6500);
const remoteBudget=10*1024*1024;
function candidates(url){
 const variants=[];
 try{
  const u=new URL(url);
  if(u.hostname.endsWith(".supabase.co")&&/\/storage\/v1\/object\/public\//.test(u.pathname)&&/-w\d+\.[a-z]+$/i.test(u.pathname)){
   const original=new URL(u);original.pathname=original.pathname.replace(/-w\d+(?=\.[a-z]+$)/i,"");variants.push(original.href);
  }
  if(u.hostname==="images.unsplash.com"){const original=new URL(u);original.searchParams.set("w","1600");original.searchParams.delete("h");original.searchParams.set("q","85");variants.push(original.href);}
  if(u.hostname.endsWith("tripadvisor.com")){const original=new URL(u);original.searchParams.set("w","1600");original.searchParams.set("h","-1");variants.push(original.href);}
 }catch{}
 return [...new Set([...variants,url])];
}
async function download(url){
 const response=await fetch(url,{signal:AbortSignal.timeout(timeout),redirect:"error",headers:{accept:"image/*"}});
 if(!response.ok||!response.body||!response.headers.get("content-type")?.startsWith("image/"))throw Error("HTTP "+response.status);
 if(Number(response.headers.get("content-length"))>remoteBudget)throw Error("Image too large");
 const chunks=[];let total=0;const reader=response.body.getReader();
 try{for(;;){const {done,value}=await reader.read();if(done)break;total+=value.length;if(total>remoteBudget)throw Error("Image too large");chunks.push(value);}}finally{await reader.cancel().catch(()=>{});}
 return Buffer.concat(chunks,total);
}
async function metadata(bytes){
 const m=await sharp(bytes,{limitInputPixels:36_000_000}).metadata();
 if(!m.width||!m.height)throw Error("No dimensions");
 const swap=[5,6,7,8].includes(m.orientation);return {width:swap?m.height:m.width,height:swap?m.width:m.height};
}
async function inspect(url){
 try{
  if(url.startsWith("/")){
   const p=resolve(pub,"."+url);if(!p.startsWith(pub+"/"))throw Error("Invalid local photo");
   const bytes=await readFile(p);const dim=await metadata(bytes);dimensions[url]=dim;return {...dim,display:url,source:url};
  }
  let best;
  for(const candidate of candidates(url)){
   try{const bytes=await download(candidate);const dim=await metadata(bytes);if(!best||dim.width*dim.height>best.dim.width*best.dim.height)best={bytes,dim,candidate};if(Math.min(dim.width,dim.height)>=960&&Math.max(dim.width,dim.height)>=1400)break;}catch{}
  }
  if(!best)throw Error("No readable original");
  const buffer=await sharp(best.bytes,{limitInputPixels:36_000_000}).rotate().resize({width:1600,height:1600,fit:"inside",withoutEnlargement:true}).webp({quality:86,effort:3}).toBuffer();
  const dim=await metadata(buffer),name=createHash("sha256").update(url).digest("hex").slice(0,24)+".webp",display="/catalog/quality/"+name;
  await writeFile(join(out,name),buffer);images[url]=display;dimensions[display]=dim;return {...dim,display,source:best.candidate};
 }catch(e){return {error:String(e.message||e)};}
}
let index=0;
await Promise.all(Array.from({length:12},async()=>{for(;;){const i=index++;if(i>=urls.length)return;results[urls[i]]=await inspect(urls[i]);}}));
const cardScore=r=>r&&!r.error?Math.min(r.width,r.height*1.6):0;
for(const v of venues){
 // Only substitute a known seeded photo; independently uploaded artwork is never overridden.
 const sources=[...new Set(v.sources)];
 const selected=franchiseCovers[v.slug];
 if(selected){
  // Respect the selected picture even if a different old gallery image scores higher.
  // Cache an authentic alternate if a third-party host is unavailable at build time.
  const available=[selected.primary,...selected.alternates].find(url=>results[url]&&!results[url].error);
  if(available)images[selected.primary]=results[available].display;
  continue;
 }
 const real=v.gallery.filter(p=>!p.alt?.startsWith("Imagen gastronómica ilustrativa")).map(p=>p.url);
 const best=[v.cover,...real].filter(Boolean).map(u=>({u,r:results[u]})).filter(x=>cardScore(x.r)>=480).sort((a,b)=>cardScore(b.r)-cardScore(a.r))[0];
 if(best){const replace=sources.filter(u=>cardScore(results[u])<720&&cardScore(best.r)>cardScore(results[u])*1.15);if(replace.length)cards[v.slug]={sources:replace,url:best.r.display};}
}
await writeFile(resolve(root,"lib/catalog-photo-quality.generated.json"),JSON.stringify({images,cards,dimensions})+"\n");
const report={businesses:venues.length,uniquePhotos:urls.length,verified:urls.filter(u=>!results[u]?.error).length,unavailable:urls.filter(u=>results[u]?.error).length,cardReplacements:Object.keys(cards).length,lowResolution:urls.filter(u=>results[u]&&!results[u].error&&Math.min(results[u].width,results[u].height)<480).length,venues:venues.map(v=>({slug:v.slug,cover:v.sources.map(u=>({url:u,...results[u]})),gallery:v.gallery.map(p=>({url:p.url,...results[p.url]})),replacement:cards[v.slug]?.url||null}))};
await mkdir(resolve(root,".photo-audit"),{recursive:true});await writeFile(resolve(root,".photo-audit/report.json"),JSON.stringify(report,null,2));
console.log("PHOTO AUDIT "+JSON.stringify(Object.fromEntries(Object.entries(report).filter(([k])=>k!=="venues"))));
