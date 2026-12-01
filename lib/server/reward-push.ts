import {authPool} from "@/lib/server/db";
import {pushConfigured,sendWebPush,type PushDelivery} from "@/lib/server/web-push";
export async function dispatchRewardPush(limit=8){
 if(!pushConfigured())return 0;
 let processed=0;
 for(let i=0;i<limit;i++){
  const item=(await authPool.query<PushDelivery>("SELECT * FROM public.claim_reward_push()")).rows[0];
  if(!item)break;
  let success=false,expired=false,retry=false;
  try{await sendWebPush(item);success=true}
  catch(e){const status=(e as {statusCode?:number}).statusCode;expired=status===404||status===410;retry=!status||status===429||status>=500}
  await authPool.query("SELECT public.finish_reward_push($1::uuid,$2::boolean,$3::boolean,$4::boolean)",[item.delivery_id,success,expired,retry]);
  processed++;
 }
 return processed;
}
