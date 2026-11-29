"use client";
import {db} from "@/lib/supabase";
import {offlineAccount,read} from "@/lib/client/offline";
import type {ExternalCard,ExternalCode} from "@/lib/external-card-types";
const key="kreyvi-offline-v1:external-cards";
export function cachedExternalCards(user:string):ExternalCard[]{const cached=read<{id:string;cards:ExternalCard[]}>(key);return offlineAccount()?.id===user&&cached?.id===user?cached.cards:[]}
export function cacheExternalCards(user:string,cards:ExternalCard[]){try{if(offlineAccount()?.id===user&&offlineAccount()?.area==="customer")localStorage.setItem(key,JSON.stringify({id:user,cards}))}catch{}}
export async function externalCards(user:string,action:"list"|"create"|"update"|"delete",input:Partial<ExternalCode&{id:string;name:string;color:string;customer_favorite:boolean}>={}){
 const r=await db().rpc("customer_external_cards",{p_action:action,p_id:input.id??null,p_name:input.name??null,p_format:input.format??null,p_value:input.value??null,p_color:input.color??null,p_favorite:input.customer_favorite??null});
 if(r.error)throw Error(r.error.message);
 const data=r.data as {id:string|null;cards:ExternalCard[]};cacheExternalCards(user,data.cards);return data;
}
