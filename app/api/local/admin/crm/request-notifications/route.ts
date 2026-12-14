import {createHmac,timingSafeEqual} from "node:crypto";
import {authPool,asActor,ApiError,responseError,type Actor} from "@/lib/server/db";
import {callMailbox,mailboxFailureCode} from "@/lib/server/crm-mailbox";
export const runtime="nodejs";
export const dynamic="force-dynamic";
const address=/^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/;
const headers={"Cache-Control":"no-store"};
async function worker(request:Request):Promise<Actor>{
 const time=request.headers.get("x-request-worker-time")||"",signature=request.headers.get("x-request-worker-signature")||"",secret=process.env.AUTH_PGPASSWORD;
 if(!secret||!/^\d{13}$/.test(time)||Math.abs(Date.now()-Number(time))>60000||! /^[a-f0-9]{64}$/.test(signature))throw new ApiError("No autorizado.",401);
 const expected=createHmac("sha256",secret).update("public-request-notifications-v1:"+time).digest();
 if(!timingSafeEqual(expected,Buffer.from(signature,"hex")))throw new ApiError("No autorizado.",401);
 const user=(await authPool.query("SELECT id,email,raw_user_meta_data FROM auth.users WHERE id=public.crm_mail_sync_actor() AND email_confirmed_at IS NOT NULL")).rows[0];
 if(!user)throw new ApiError("Configura la sincronización del buzón CRM.",503);
 const actor:Actor={id:user.id,email:user.email,user_metadata:user.raw_user_meta_data||{},email_verified:true};
 if(!await asActor(actor,async c=>(await c.query("SELECT public.is_platform_admin() AS allowed")).rows[0]?.allowed))throw new ApiError("No autorizado.",403);
 return actor;
}
function message(row:any){
 const title=row.kind==="demo"?"Nueva solicitud de demo":row.kind==="access"?"Nueva solicitud de acceso":"Nueva consulta web";
 const subject=("Kreyvi | "+title+(row.business_name?": "+String(row.business_name).replace(/[\r\n]/g," "):"")).slice(0,200);
 const text=[title+" recibida desde la web de Kreyvi.","","Contacto: "+row.contact_name,"Correo para responder: "+row.contact_email,
 ...(row.kind==="support"?["Tema: "+row.topic]:["Negocio: "+row.business_name,"Sector: "+(row.category||"No indicado"),"Ciudad: "+row.city,"País: "+(row.country_code||"No indicado"),"Teléfono: "+(row.contact_phone||"No indicado")]),
 "","Mensaje: "+(row.message||"Sin mensaje"),"",...(row.crm_prospect_id?["Ficha CRM: "+row.crm_prospect_id]:[]),"Referencia: "+row.request_id,"Aviso interno de una solicitud recibida. No implica consentimiento para publicidad."].join("\n");
 return {subject,text};
}
export async function POST(request:Request){
 try{
  const actor=await worker(request);
  // Fixed, operator-configured destinations, never taken from public form input.
  // The explicitly designated recipients do not need a customer account.
  const raw=process.env.LP_DEMO_COPY_EMAILS||"jose.fraga@gmail.com,daksharomero@gmail.com";
  const copies=[...new Set(raw.split(",").map(x=>x.trim().toLowerCase()).map(x=>x==="dasaromero@gmail.com"?"daksharomero@gmail.com":x))];
  if(copies.length<2||copies.some(x=>!address.test(x)))throw new ApiError("Revisa los destinatarios internos de formularios.",503);
  let queued=0,retry=0,unknown=0,failed=0;
  for(let i=0;i<3;i++){
   const row=(await authPool.query("SELECT * FROM public.claim_public_request_delivery($1::text[])",[copies])).rows[0];
   if(!row)break;
   // Never deliver to the previously mistyped copy address, even for an old queued job.
   if(row.recipient==="dasaromero@gmail.com"){await authPool.query("SELECT public.finish_public_request_delivery($1,$2,$3,$4,$5)",[row.delivery_id,row.lease,"failed","RECIPIENT_CORRECTED",null]);failed++;continue;}
   let status="retry",reason:string|null=null,ref:string|null=null;
   try{
    const data=await callMailbox(actor,{command:"send_email",args:{to:row.recipient,...message(row),track_opens:false,track_clicks:false}},row.mailbox);
    if(data?.queued===true){status="queued";ref=typeof data?.id==="string"?data.id:typeof data?.message_id==="string"?data.message_id:null;queued++;}
    else{status="unknown";reason="PROVIDER_UNCONFIRMED";unknown++;}
   }catch(error){
    reason=mailboxFailureCode(error);
    if(["PROVIDER_NETWORK","UNKNOWN","PROVIDER_REJECTED","INTERNAL","CRM_REJECTED_502"].includes(reason)){status="unknown";unknown++;}
    else if(["INVALID_TOADDRESS","RECIPIENT_UNSUBSCRIBED","INVALID_ARGS","FORBIDDEN_HTML_CONTENT"].includes(reason)){status="failed";failed++;}
    else{status="retry";retry++;}
   }
   await authPool.query("SELECT public.finish_public_request_delivery($1,$2,$3,$4,$5)",[row.delivery_id,row.lease,status,reason,ref]);
   if(status!=="queued")console.warn("Avisos de formularios:",status,reason);
  }
  return Response.json({queued,retry,unknown,failed},{headers});
 }catch(e){return responseError(e);}
}
