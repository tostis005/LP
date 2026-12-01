import {authPool} from "@/lib/server/db";
import {pushConfigured,sendWebPush,type PushDelivery} from "@/lib/server/web-push";

export async function dispatchCampaignPush(id:string,offerId:string|null,limit=10){
 let sent=0,failed=0;
 for(let i=0;i<limit;i++){
  const q=await authPool.query<PushDelivery>("SELECT * FROM public.claim_push_delivery($1::uuid)",[id]);
  const item=q.rows[0];
  if(!item)break;
  let ok=false,expired=false;
  try{await sendWebPush({...item,offer_id:offerId});ok=true;sent++;}
  catch(error){failed++;const status=(error as {statusCode?:number}).statusCode;expired=status===404||status===410;console.warn("Proveedor push rechazó una entrega",status||"error");}
  await authPool.query("SELECT public.finish_push_delivery($1::uuid,$2::boolean,$3::boolean)",[item.delivery_id,ok,expired]);
 }
 return {sent,failed};
}
export async function dispatchPendingCampaignPush(limit=5){
 if(!pushConfigured())return 0;
 const rows=(await authPool.query<{id:string;offer_id:string|null}>("SELECT * FROM public.pending_push_campaigns($1::integer)",[limit])).rows;
 let processed=0;
 const batch=Math.max(1,Math.floor(limit/Math.max(1,rows.length)));
 for(const row of rows){const r=await dispatchCampaignPush(row.id,row.offer_id,batch);processed+=r.sent+r.failed;}
 return processed;
}
