import {authPool} from "@/lib/server/db";
import {sendMail,smtpReady} from "@/lib/server/auth";
import {pushConfigured,sendWebPush} from "@/lib/server/web-push";
type Reminder={delivery_id:string;token:string;label:string;business_name:string;expires_at:string;days:number;channel:"push"|"email";endpoint:string;p256dh:string;auth:string;email:string;email_allowed:boolean};
export async function dispatchRewardReminders(){
 const push=pushConfigured(),email=smtpReady()&&!!process.env.NEXT_PUBLIC_SITE_URL;
 if(!push&&!email)return 0;
 let count=0;const deadline=Date.now()+18000;
 for(let i=0;i<5&&Date.now()<deadline;i++){
  const d=(await authPool.query<{value:Reminder|null}>("SELECT public.claim_reward_expiry_reminder($1,$2) AS value",[push,email])).rows[0]?.value;
  if(!d)break;
  let channel=d.channel,status="unknown";
  const allowed=async(ch:string)=>(await authPool.query<{ok:boolean}>("SELECT public.reward_expiry_reminder_allowed($1,$2,$3,$4) AS ok",[d.delivery_id,ch,d.email,d.endpoint])).rows[0]?.ok===true;
  const title="Tu premio está a punto de vencer",body=d.label+" de "+d.business_name+(d.days===0?" vence en menos de 24 horas.":" vence en los próximos 3 días.")+" ¡No dejes pasar tu regalo!";
  try{
   if(!await allowed(channel)){status="skipped";}
   else{
    if(channel==="push"){
     try{await sendWebPush({...d,title,body_text:body,reward_token:d.token});status="sent";}
     catch(e){const code=(e as {statusCode?:number}).statusCode;if((code===404||code===410)&&d.email_allowed&&email){channel="email";}else throw e;}
    }
    if(channel==="email"){
     if(!await allowed(channel))status="skipped";
     else{await sendMail(d.email,title,body+"\n\nAbre tu premio: "+process.env.NEXT_PUBLIC_SITE_URL!.replace(/\/$/,"")+"/app/premios?premio="+encodeURIComponent(d.token)+"\n\nPuedes cambiar tus preferencias de avisos en Kreyvi.",undefined,undefined,8000);status="sent";}
    }
   }
  }catch{status="unknown";}
  await authPool.query("SELECT public.finish_reward_expiry_reminder($1,$2,$3)",[d.delivery_id,status,channel]);count++;
 }
 return count;
}
