"use client";
import {db} from "@/lib/supabase";
const doneKey=(user:string)=>"kreyvi-native-catalog-migration-v1:"+user;
export async function migrateSavedCards(user:string){
 if(typeof window==="undefined")return;
 let cards:unknown,favorites:unknown;
 try{if(localStorage.getItem(doneKey(user)))return;if(localStorage.getItem("kreyvi-catalog-synced-v1:"+user)==="1"){localStorage.setItem(doneKey(user),"1");return;}cards=JSON.parse(localStorage.getItem("kreyvi-showcase-wallet-v1:"+user)||"[]");favorites=JSON.parse(localStorage.getItem("kreyvi-catalog-favorites-v1:"+user)||"[]");}catch{return}
 const ids=Array.isArray(cards)?[...new Set(cards.filter((id):id is string=>typeof id==="string"&&id.startsWith("showcase-")))].slice(0,200):[];
 const fav=new Set(Array.isArray(favorites)?favorites:[]);
 for(let i=0;i<ids.length;i+=30){const result=await db().rpc("import_legacy_saved_cards",{p_cards:JSON.stringify(ids.slice(i,i+30).map(id=>({id,favorite:fav.has(id)})))});if(result.error)throw result.error;}
 try{localStorage.setItem(doneKey(user),"1")}catch{}
}
