import {randomUUID} from "node:crypto";
import {actorFromRequest,asActor,checkOrigin,responseError,ApiError} from "@/lib/server/db";
import {callMailbox} from "@/lib/server/crm-mailbox";
import {pueblaHtml,pueblaSubject} from "@/lib/server/crm-puebla-template";
import {caracasSubject,caracasText} from "@/lib/server/crm-caracas-template";

export const runtime="nodejs";
export const dynamic="force-dynamic";
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const validEmail=/^[^\s@,;<>?#&]+@[a-z0-9.-]+\.[a-z]{2,}$/i;

export async function POST(request:Request){
 try{
  checkOrigin(request);
  const actor=await actorFromRequest(request);
  if(!actor)throw new ApiError("Inicia sesión.",401);
  await asActor(actor,async c=>{
   if(!(await c.query("SELECT public.is_platform_admin() AS allowed")).rows[0]?.allowed)throw new ApiError("Solo administración.",403);
  });
  const raw=await request.text();
  if(raw.length>4000)throw new ApiError("Solicitud demasiado larga.",413);
  let v;try{v=JSON.parse(raw);}catch{throw new ApiError("Datos inválidos.");}
  if(!v||typeof v.id!=="string"||!uuid.test(v.id)||typeof v.email!=="string"||typeof v.name!=="string"||v.permitted!==true)throw new ApiError("Confirma el destinatario y que la comunicación está permitida.");
  const reserved=await asActor(actor,async c=>{
   if(!(await c.query("SELECT public.is_platform_admin() AS allowed")).rows[0]?.allowed)throw new ApiError("Solo administración.",403);
   // Share the same reservation lock and suppression list as the existing campaigns.
   await c.query("SELECT pg_advisory_xact_lock(hashtext('crm-sendcorex-send'))");
   const row=(await c.query("SELECT id,name,country_code,state,municipality,city,status,closed_at,email,public_email FROM public.crm_prospects WHERE id=$1::uuid FOR UPDATE",[v.id])).rows[0];
   if(!row)throw new ApiError("No se encontró el negocio.",404);
   if(row.closed_at||!["qualified","pending_review"].includes(row.status))throw new ApiError("El negocio no está disponible para un primer contacto.",409);
   const email=String(row.public_email||row.email||"").trim().toLowerCase(),name=String(row.name||"");
   if(!validEmail.test(email)||email!==v.email.trim().toLowerCase()||name!==v.name)throw new ApiError("Los datos del negocio cambiaron o el correo no es válido. Actualiza la ficha.",409);
   // Never send the Puebla launch offer outside its intended city.
   const norm=(s:unknown)=>String(s||"").trim().toLowerCase();
   const template=row.country_code==="VE"?"caracas":row.country_code==="MX"&&norm(row.state)==="puebla"&&norm(row.municipality)==="puebla"&&["puebla","heroica puebla de zaragoza","puebla de zaragoza"].includes(norm(row.city))?"puebla":null;
   if(!template)throw new ApiError("No existe una plantilla comercial aprobada para la ubicación de este negocio.",409);
   for(const address of new Set([email,...[row.email,row.public_email].map(x=>String(x||"").trim().toLowerCase()).filter(Boolean)])){
    if((await c.query("SELECT public.crm_email_blocked_for_first_contact($1) AS blocked",[address])).rows[0]?.blocked)throw new ApiError("La dirección está excluida o ya tiene un contacto o intento previo. Consulta el historial.",409);
   }
   const mailbox=(await c.query("SELECT email FROM public.crm_mailbox WHERE id=true")).rows[0];
   const domain=String(mailbox?.email||"").trim().toLowerCase().split("@")[1];
   if(!domain||domain==="kreyvi.com"||domain.endsWith(".kreyvi.com"))throw new ApiError("Configura el buzón comercial independiente de Sendcorex.");
   const shared=(await c.query("SELECT fiscal_address,daily_limit,authorized_by FROM public.crm_github_channel WHERE id=true")).rows[0];
   const local=template==="caracas"?(await c.query("SELECT fiscal_address FROM public.crm_caracas_campaign WHERE id=true AND authorized_by=$1::uuid",[actor.id])).rows[0]:null;
   const address=String(local?.fiscal_address||(shared?.authorized_by===actor.id?shared.fiscal_address:"")||"").trim();
   if(address.length<10||address.length>500||/[{}]/.test(address)||/https?:\/\//i.test(address))throw new ApiError("Configura primero la dirección fiscal en la sección de correo comercial.");
   const attempts=Number((await c.query("SELECT count(*)::int AS n FROM public.crm_mail_attempts WHERE created_at>now()-interval '24 hours'")).rows[0].n);
   const limit=template==="caracas"?Math.min(30,Number(shared?.daily_limit??30)):shared?.daily_limit===null?Infinity:Number(shared?.daily_limit??30);
   if(attempts>=limit)throw new ApiError("Límite diario configurado del CRM alcanzado.",429);
   const attempt=randomUUID();
   await c.query("INSERT INTO public.crm_mail_attempts(id,recipient) VALUES($1::uuid,$2)",[attempt,email]);
   return {email,name,address,template,attempt};
  });
  const {email,name,address,template,attempt}=reserved;
  const content=template==="caracas"?{subject:caracasSubject(name.replace(/[\r\n]+/g," ")),text:caracasText(name,address)}:{subject:pueblaSubject,html:pueblaHtml(name,address)};
  const data=await callMailbox(actor,{command:"send_email",args:{to:email,to_name:name,...content,unsubscribe:true,track_opens:false,track_clicks:false}});
  if(data?.queued!==true)throw new ApiError("Sendcorex no confirmó la cola. Consulta el historial antes de repetir.",502);
  await asActor(actor,async c=>{await c.query("SELECT public.crm_record_contacted_email($1)",[email]);});
  return Response.json({queued:true,attempt,template,message_uid:data?.message_uid??null},{headers:{"Cache-Control":"no-store"}});
 }catch(e){return responseError(e);}
}
