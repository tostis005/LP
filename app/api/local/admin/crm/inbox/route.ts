import {actorFromRequest,asActor,checkOrigin,responseError,ApiError} from "@/lib/server/db";
import {callMailbox} from "@/lib/server/crm-mailbox";
export const runtime="nodejs";
export const dynamic="force-dynamic";
const json=(data:unknown)=>Response.json(data,{headers:{"Cache-Control":"no-store"}});
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
function address(v:unknown){const s=typeof v==="string"?v.trim().toLowerCase():"";return s.length<=254&&/^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(s)?s:"";}
function identity(v:any){const mailbox=address(v.mailbox),correspondent=address(v.correspondent),id=typeof v.id==="string"?v.id:"";if(!mailbox||!correspondent||!id||id.length>300)throw new ApiError("Mensaje inválido.");return {mailbox,correspondent,id};}
async function admin(request:Request){const actor=await actorFromRequest(request);if(!actor)throw new ApiError("Inicia sesión.",401);await asActor(actor,async c=>{if(!(await c.query("SELECT public.is_platform_admin() AS allowed")).rows[0]?.allowed)throw new ApiError("Solo administración.",403);});return actor;}
const active="h.source='inbox' AND h.direction='inbound' AND h.mailbox=(SELECT email FROM public.crm_mailbox WHERE id=true)";
const readJoin=" LEFT JOIN public.crm_mail_read r ON r.user_id=auth.uid() AND r.mailbox=h.mailbox AND r.external_id=h.external_id AND r.correspondent=h.correspondent ";
const contactJoin=` LEFT JOIN LATERAL (SELECT p.id,p.name,p.status,p.closed_at FROM public.crm_prospects p WHERE h.correspondent IN (lower(btrim(p.email)),lower(btrim(p.public_email))) ORDER BY (p.closed_at IS NOT NULL OR p.status='do_not_contact'),p.name,p.id LIMIT 1) p ON true `;
export async function GET(request:Request){
 try{
  const actor=await admin(request),params=new URL(request.url).searchParams;
  return json(await asActor(actor,async c=>{
   const mailbox=(await c.query("SELECT email FROM public.crm_mailbox WHERE id=true")).rows[0]?.email;
   if(!mailbox)return {connected:false,unread:0,messages:[],more:false};
   if(params.get("view")==="message"){
    const m=identity(Object.fromEntries(params));
    const message=(await c.query(`SELECT h.mailbox,h.external_id,h.correspondent,h.subject,h.occurred_at,h.body_text,r.read_at IS NOT NULL AS is_read,p.id AS contact_id,p.name AS contact_name,COALESCE(p.closed_at IS NULL AND p.status<>'do_not_contact',true) AS can_reply FROM public.crm_mail_history h ${readJoin} ${contactJoin} WHERE ${active} AND h.mailbox=$1 AND h.external_id=$2 AND h.correspondent=$3`,[m.mailbox,m.id,m.correspondent])).rows[0];
    if(!message)throw new ApiError("Mensaje no disponible.",404);return {message};
   }
   const unread=Number((await c.query(`SELECT count(*)::int AS n FROM public.crm_mail_history h ${readJoin} WHERE ${active} AND r.read_at IS NULL`)).rows[0].n);
   if(params.get("view")!=="list")return {connected:true,unread};
   const offset=Math.max(0,Math.min(100000,Math.floor(Number(params.get("offset"))||0)));
   const messages=(await c.query(`SELECT h.mailbox,h.external_id,h.correspondent,h.subject,h.occurred_at,left(h.body_text,240) AS body_text,r.read_at IS NOT NULL AS is_read,p.id AS contact_id,p.name AS contact_name,COALESCE(p.closed_at IS NULL AND p.status<>'do_not_contact',true) AS can_reply FROM public.crm_mail_history h ${readJoin} ${contactJoin} WHERE ${active} AND ($1::boolean=false OR r.read_at IS NULL) ORDER BY h.occurred_at DESC,h.external_id,h.correspondent LIMIT 26 OFFSET $2`,[params.get("unread")==="1",offset])).rows;
   return {connected:true,unread,messages:messages.slice(0,25),more:messages.length>25};
  }));
 }catch(e){return responseError(e);}
}
export async function POST(request:Request){
 try{
  checkOrigin(request);const actor=await admin(request);
  const raw=await request.text();if(raw.length>100000)throw new ApiError("Solicitud demasiado larga.",413);const v=JSON.parse(raw);
  if(v.action==="read_all"){
   await asActor(actor,async c=>{await c.query(`INSERT INTO public.crm_mail_read(user_id,mailbox,external_id,correspondent) SELECT auth.uid(),h.mailbox,h.external_id,h.correspondent FROM public.crm_mail_history h WHERE ${active} ON CONFLICT DO NOTHING`);});return json({ok:true});
  }
  const m=identity(v),args=[m.mailbox,m.id,m.correspondent];
  const stored=await asActor(actor,async c=>(await c.query(`SELECT h.subject FROM public.crm_mail_history h WHERE ${active} AND h.mailbox=$1 AND h.external_id=$2 AND h.correspondent=$3`,args)).rows[0]);
  if(!stored)throw new ApiError("El mensaje no pertenece al buzón comercial conectado.",404);
  if(v.action==="read"){
   await asActor(actor,async c=>{if(v.read===false)await c.query("DELETE FROM public.crm_mail_read WHERE user_id=auth.uid() AND mailbox=$1 AND external_id=$2 AND correspondent=$3",args);
    else await c.query("INSERT INTO public.crm_mail_read(user_id,mailbox,external_id,correspondent) VALUES(auth.uid(),$1,$2,$3) ON CONFLICT DO NOTHING",args);});
   return json({ok:true});
  }
  if(v.action!=="reply")throw new ApiError("Acción inválida.");
  const text=typeof v.text==="string"?v.text.trim():"",attempt=typeof v.attempt==="string"?v.attempt:"",contact=typeof v.contact==="string"?v.contact:null;
  if(!text||text.length>15000||!uuid.test(attempt)||(contact&&!uuid.test(contact)))throw new ApiError("Respuesta inválida.");
  const thread=await callMailbox(actor,{command:"get_thread",args:{id:m.id,include_body:false}},m.mailbox);
  const original=Array.isArray(thread?.messages)?thread.messages.find((x:any)=>x.message_uid===m.id):null;
  if(!original||original.direction!=="inbound"||address(original.from_email)!==m.correspondent)throw new ApiError("No se pudo verificar el correo original en Sendcorex.",409);
  const replyTo=Array.isArray(original.reply_to)?original.reply_to:[];
  const target=replyTo.length?address(replyTo[0]?.email||replyTo[0]):m.correspondent;
  if(!target||target===m.mailbox||replyTo.length>1)throw new ApiError("El destinatario de respuesta no es válido.",409);
  const already=await asActor(actor,async c=>{
   await c.query("SELECT pg_advisory_xact_lock(hashtext('crm-sendcorex-send'))");
   const connected=(await c.query("SELECT email FROM public.crm_mailbox WHERE id=true")).rows[0]?.email;
   if(connected!==m.mailbox)throw new ApiError("El buzón cambió. Actualiza la ficha.",409);
   const contacts=(await c.query("SELECT id,status,closed_at,lower(btrim(email)) AS email,lower(btrim(public_email)) AS public_email FROM public.crm_prospects WHERE $1 IN(lower(btrim(email)),lower(btrim(public_email)))",[m.correspondent])).rows;
   const eligible=contacts.filter(p=>!p.closed_at&&p.status!=="do_not_contact"&&(!contact||p.id===contact));
   if((contact||contacts.length)&&!eligible.length)throw new ApiError("El negocio está cerrado o excluido de comunicaciones.",409);
   if(target!==m.correspondent&&!eligible.some(p=>[p.email,p.public_email].includes(target)))throw new ApiError("El correo Reply-To difiere del contacto registrado. Verifica esa dirección antes de responder.",409);
   if((await c.query("SELECT 1 FROM public.crm_email_exclusions WHERE lower(btrim(email))=ANY($1::text[]) LIMIT 1",[[target,m.correspondent]])).rowCount)throw new ApiError("El contacto está excluido de comunicaciones.",409);
   const previous=(await c.query("SELECT mailbox,external_id,correspondent,queued_at FROM public.crm_reply_attempts WHERE user_id=auth.uid() AND attempt_id=$1::uuid",[attempt])).rows[0];
   if(previous){if(previous.mailbox===m.mailbox&&previous.external_id===m.id&&previous.correspondent===m.correspondent&&previous.queued_at)return true;throw new ApiError("Esta respuesta ya se intentó. Comprueba el historial antes de repetir.",409);}
   await c.query("INSERT INTO public.crm_reply_attempts(user_id,attempt_id,mailbox,external_id,correspondent) VALUES(auth.uid(),$1::uuid,$2,$3,$4)",[attempt,...args]);return false;
  });
  if(already)return json({queued:true});
  const result=await callMailbox(actor,{command:"reply",args:{id:m.id,text,reply_all:false,track_opens:false,track_clicks:false}},m.mailbox);
  if(result?.queued!==true)throw new ApiError("Sendcorex no confirmó el envío. Comprueba el historial antes de repetir.",502);
  await asActor(actor,async c=>{
   await c.query("UPDATE public.crm_reply_attempts SET queued_at=now() WHERE user_id=auth.uid() AND attempt_id=$1::uuid",[attempt]);
   await c.query("INSERT INTO public.crm_mail_read(user_id,mailbox,external_id,correspondent) VALUES(auth.uid(),$1,$2,$3) ON CONFLICT DO NOTHING",args);
   const uid=typeof result.message_uid==="string"?result.message_uid:"";
   if(uid&&uid!==m.id&&uid.length<=300){const subject=/^re:/i.test(stored.subject)?stored.subject:"Re: "+stored.subject;
    await c.query("INSERT INTO public.crm_mail_history(mailbox,source,external_id,correspondent,direction,occurred_at,subject,body_text,delivery_status) VALUES($1,'sent',$2,$3,'outbound',now(),$4,$5,'queued') ON CONFLICT DO NOTHING",[m.mailbox,uid,target,subject,text]);}
  });
  return json({queued:true});
 }catch(e){return responseError(e);}
}
