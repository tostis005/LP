"use client";
import {getShowcaseCards,showcaseById,replaceShowcaseCards} from "@/lib/showcase-directory";
const endpoint="/api/local/catalog-cards";
const migrationKey=(user:string)=>"kreyvi-catalog-synced-v1:"+user;
async function request(user:string,payload?:object){
 const response=await fetch(endpoint,{credentials:"same-origin",cache:"no-store",signal:AbortSignal.timeout(10000),...(payload?{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({...payload,expectedUser:user})}:{})});
 const result=await response.json() as {userId?:string;ids?:unknown;error?:string};
 if(!response.ok||result.userId!==user||!Array.isArray(result.ids))throw Error(result.error||"No hemos podido guardar tus tarjetas.");
 return result.ids.filter((id):id is string=>typeof id==="string"&&showcaseById.has(id));
}
function migrated(user:string){try{return localStorage.getItem(migrationKey(user))==="1"}catch{return true}}
function mark(user:string){try{localStorage.setItem(migrationKey(user),"1")}catch{}}
export async function refreshCatalogCards(user:string){
 const old=getShowcaseCards(user).map(c=>c.id);
 let ids=await request(user);
 // Preserve previously saved cards once, then the server is authoritative on every device.
 if(!migrated(user)){
  if(old.some(id=>!ids.includes(id)))ids=await request(user,{action:"import",ids:old});
  mark(user);
 }
 return replaceShowcaseCards(user,ids);
}
export async function setCatalogCard(user:string,id:string,add:boolean){
 if(!showcaseById.has(id))throw Error("Tarjeta no disponible.");
 if(!migrated(user))await refreshCatalogCards(user);
 const ids=await request(user,{action:add?"add":"remove",id});
 return replaceShowcaseCards(user,ids);
}
