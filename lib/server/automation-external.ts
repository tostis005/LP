import {authPool} from "@/lib/server/db";
import {sendMail,smtpReady} from "@/lib/server/auth";
import {pushConfigured,sendWebPush} from "@/lib/server/web-push";
import {campaignPlainText,campaignEmailHtml,campaignWhatsAppText} from "@/lib/marketing-rich";
export function automaticChannels(){
 const site=!!process.env.NEXT_PUBLIC_SITE_URL;
 return {email:site&&process.env.LP_ENABLE_MARKETING_SEND==="true"&&smtpReady(),whatsapp:site&&process.env.LP_ENABLE_WHATSAPP_SEND==="true"&&!!process.env.WHATSAPP_ACCESS_TOKEN&&/^\d{5,30}$/.test(process.env.WHATSAPP_PHONE_NUMBER_ID||"")&&!!process.env.WHATSAPP_MARKETING_TEMPLATE,push:pushConfigured()};
}
type Delivery={delivery_id:string;offer_id:string;channel:string;title:string;preview:string;details:string;business_name:string;email:string;phone:string;unsubscribe_token:string;endpoint:string;p256dh:string;auth:string};
export async function dispatchAutomaticExternal(){
 const channels=Object.entries(automaticChannels()).filter(([,ready])=>ready).map(([channel])=>channel);
 let accepted=0,unknown=0;
 if(!channels.length)return {accepted,unknown};
 const site=(process.env.NEXT_PUBLIC_SITE_URL||"").replace(/\/$/,"");
 const deadline=Date.now()+30000;
 for(let i=0;i<12&&Date.now()<deadline;i++){
  const r=await authPool.query<{value:Delivery|null}>("SELECT public.automation_external_claim($1::text[]) AS value",[channels]);
  const d=r.rows[0]?.value;if(!d)break;
  let ok=false,expired=false;
  try{
   const link=site+"/app/novedades/"+d.offer_id,unsubscribe=site+"/baja/"+d.unsubscribe_token;
   if(d.channel==="push")await sendWebPush({...d,body_text:d.preview});
   else if(d.channel==="email"){
    if(!(await authPool.query("SELECT 1 FROM auth.users WHERE lower(email)=lower($1) AND email_confirmed_at IS NOT NULL",[d.email])).rowCount)throw Error("Correo pendiente de verificación");
    const body=d.details+"\n\n[Ver aviso en KREYVI]("+link+")";
    const image=(await authPool.query<{image_url:string|null}>("SELECT image_url FROM public.business_offers WHERE id=$1::uuid",[d.offer_id])).rows[0]?.image_url;
    await sendMail(d.email,d.title,campaignPlainText(body)+"\n\nDejar de recibir promociones: "+unsubscribe,campaignEmailHtml(body,d.business_name,unsubscribe,image),undefined,10000);
   }else{
    if(!/^\+[1-9][0-9]{7,14}$/.test(d.phone))throw Error("phone");
    const message=campaignWhatsAppText(d.preview+"\n\nVer aviso: "+link+"\nBaja: "+unsubscribe);
    if(message.length<3||message.length>900)throw Error("template length");
    const response=await fetch("https://graph.facebook.com/v26.0/"+process.env.WHATSAPP_PHONE_NUMBER_ID+"/messages",{method:"POST",headers:{"Content-Type":"application/json",Authorization:"Bearer "+process.env.WHATSAPP_ACCESS_TOKEN},body:JSON.stringify({messaging_product:"whatsapp",recipient_type:"individual",to:d.phone.slice(1),type:"template",template:{name:process.env.WHATSAPP_MARKETING_TEMPLATE,language:{code:process.env.WHATSAPP_TEMPLATE_LANGUAGE||"es_MX"},components:[{type:"body",parameters:[{type:"text",text:message}]}]}}),signal:AbortSignal.timeout(12000)});
    if(!response.ok||!(await response.json())?.messages?.[0]?.id)throw Error("provider");
   }
   ok=true;accepted++;
  }catch(e){unknown++;const status=(e as {statusCode?:number}).statusCode;expired=status===404||status===410;}
  await authPool.query("SELECT public.automation_external_finish($1::uuid,$2::boolean,$3::boolean)",[d.delivery_id,ok,expired]);
 }
 return {accepted,unknown};
}
