import {imagePath,validateInlineCampaignImages} from "@/lib/server/campaign-image";
import {actorFromRequest,asActor,checkOrigin,responseError,ApiError} from "@/lib/server/db";
import {smtpReady} from "@/lib/server/auth";
import {pushConfigured} from "@/lib/server/web-push";
import {dispatchCampaignPush} from "@/lib/server/campaign-push";
export const runtime="nodejs";
export const dynamic="force-dynamic";
const uuid=/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i;
type Channel="email"|"whatsapp"|"push";
type NewOffer={action?:string;business_id?:string;title?:string;preview?:string;details?:string;
 terms?:string;image_url?:string|null;valid_until?:string|null;valid_from?:string|null;kind?:"offer"|"news"|"notice";channels?:Channel[];offer_id?:string;expected_total_cents?:number;audience_hash?:string;audience?:unknown;incentive?:unknown};
const headers={"Cache-Control":"no-store"};
export async function GET(request:Request){
 try{
  const actor=await actorFromRequest(request);
  if(!actor)throw new ApiError("Inicia sesión para consultar tus ofertas.",401);
  const url=new URL(request.url),business=url.searchParams.get("business"),id=url.searchParams.get("id");
  if(business){
   if(!uuid.test(business))throw new ApiError("Negocio inválido.");
   const {offers,hiddenCampaignIds}=await asActor(actor,async client=>{
    const ok=await client.query<{allowed:boolean}>("SELECT (public.is_business_manager($1::uuid) OR public.is_platform_admin()) AS allowed",[business]);
    if(!ok.rows[0]?.allowed)throw new ApiError("No autorizado.",403);
    const offers=(await client.query(
     "SELECT o.id,o.title,o.preview,o.details,o.terms,o.image_url,o.kind,to_char(o.valid_from,'YYYY-MM-DD') AS valid_from,to_char(o.valid_until,'YYYY-MM-DD') AS valid_until,o.created_at,o.push_campaign_id,(public.manager_manual_offer_incentive(o.id)->>'kind') AS growth_kind, public.manager_manual_offer_incentive(o.id) AS incentive, "+
     "(SELECT count(*)::int FROM public.offer_receipts r WHERE r.offer_id=o.id) AS delivered, "+
     "(SELECT coalesce(json_agg(json_build_object('id',q.id,'channel',q.channel,'status',q.status,"+
     "'recipient_count',q.recipient_count,'sent_count',q.sent_count,'failed_count',q.failed_count)), '[]'::json) "+
     "FROM (SELECT c.id,c.channel,c.status,c.recipient_count,c.sent_count,c.failed_count "+
     "FROM public.marketing_campaigns c WHERE c.offer_id=o.id UNION ALL "+
     "SELECT p.id,'push'::text,p.status,p.recipient_count,p.sent_count,p.failed_count "+
     "FROM public.push_campaigns p WHERE p.id=o.push_campaign_id) q) AS campaigns, "+
     "(SELECT count(*)::int FROM public.offer_campaign_charges x WHERE x.offer_id=o.id) AS charged_channels, "+
     "(SELECT coalesce(sum(x.amount_cents),0)::bigint FROM public.offer_campaign_charges x WHERE x.offer_id=o.id) AS confirmed_cents, "+
     "(SELECT min(x.currency) FROM public.offer_campaign_charges x WHERE x.offer_id=o.id) AS confirmed_currency "+
     "FROM public.business_offers o WHERE o.business_id=$1::uuid AND o.archived_at IS NULL AND (NOT o.growth_managed OR public.manager_manual_offer_incentive(o.id) IS NOT NULL) AND NOT EXISTS ("+
     "SELECT 1 FROM public.automation_rules a WHERE a.offer_id=o.id) ORDER BY o.created_at DESC LIMIT 100",[business])).rows;
    const hidden=await client.query<{id:string}>(
     "SELECT c.id FROM public.marketing_campaigns c JOIN public.business_offers o ON o.id=c.offer_id WHERE o.business_id=$1::uuid AND o.archived_at IS NOT NULL UNION SELECT o.push_campaign_id AS id FROM public.business_offers o WHERE o.business_id=$1::uuid AND o.archived_at IS NOT NULL AND o.push_campaign_id IS NOT NULL UNION SELECT h.campaign_id AS id FROM public.demo_hidden_campaigns h WHERE h.business_id=$1::uuid",[business]);
    return {offers,hiddenCampaignIds:hidden.rows.map(row=>row.id)};
   });
   return Response.json({offers,hiddenCampaignIds},{headers});
  }
  if(id&&!uuid.test(id))throw new ApiError("Oferta inválida.");
  const rows=await asActor(actor,async client=>{
   return (await client.query(
    "SELECT o.id,o.business_id,o.title,o.preview,o.details,o.terms,o.image_url,o.kind,to_char(o.valid_from,'YYYY-MM-DD') AS valid_from,to_char(o.valid_until,'YYYY-MM-DD') AS valid_until,o.created_at, "+
    "r.received_at,r.seen_at,b.name AS business_name,b.logo_url AS business_logo,b.slug AS business_slug,(o.growth_managed OR o.growth_attached) AS growth_managed, "+
    "(SELECT m.id FROM public.loyalty_memberships m WHERE m.business_id=o.business_id AND m.customer_id=r.customer_id LIMIT 1) AS membership_id "+
    "FROM public.offer_receipts r JOIN public.business_offers o ON o.id=r.offer_id "+
    "JOIN public.businesses b ON b.id=o.business_id "+
    "WHERE r.customer_id=$1::uuid AND o.archived_at IS NULL AND b.active "+
    "AND b.slug NOT IN ('interno-cafe-noma','interno-brunch-club','interno-barba-norte','interno-studio-verde','interno-taco-lumbre','interno-pan-mar','interno-dulce-frontera','interno-punto-fit','interno-lavanda-spa','interno-marea-pets') "+
    "AND EXISTS (SELECT 1 FROM public.loyalty_memberships m WHERE m.customer_id=r.customer_id AND m.business_id=o.business_id AND NOT m.customer_hidden) "+(id?"AND o.id=$2::uuid ":"")+
    "ORDER BY r.received_at DESC LIMIT 100",id?[actor.id,id]:[actor.id])).rows;
  });
  if(id&&!rows.length)throw new ApiError("Esta oferta no está disponible en tus novedades.",404);
  return Response.json(id?{offer:rows[0]}:{items:rows,unread:rows.filter(x=>!x.seen_at).length},{headers});
 }catch(error){return responseError(error);}
}
export async function POST(request:Request){
 try{
  checkOrigin(request);
  const actor=await actorFromRequest(request);
  if(!actor)throw new ApiError("Inicia sesión para continuar.",401);
  const raw=await request.text();
  if(raw.length>18000)throw new ApiError("El contenido es demasiado largo.",413);
  const input=JSON.parse(raw) as NewOffer;
  if(input.action==="read"){
   if(!uuid.test(input.offer_id||""))throw new ApiError("Oferta inválida.");
   await asActor(actor,async client=>client.query(
    "UPDATE public.offer_receipts SET seen_at=coalesce(seen_at,now()) WHERE customer_id=$1::uuid AND offer_id=$2::uuid",
    [actor.id,input.offer_id]));
   return Response.json({ok:true},{headers});
  }
  if(input.action==="archive_draft"||input.action==="archive_campaign"){
   if(!uuid.test(input.offer_id||"")||!uuid.test(input.business_id||""))throw new ApiError("Campaña inválida.");
   await asActor(actor,async client=>client.query("SELECT public.archive_manual_offer($1::uuid,$2::uuid)",[input.business_id,input.offer_id]));
   return Response.json({ok:true},{headers});
  }
  if(input.action==="save_audience"){
   if(!uuid.test(input.offer_id||"")||!input.audience||typeof input.audience!=="object"||Array.isArray(input.audience))throw new ApiError("Audiencia inválida.");
   await asActor(actor,async client=>client.query("SELECT public.save_offer_audience($1::uuid,$2::jsonb)",[input.offer_id,JSON.stringify(input.audience)]));
   return Response.json({ok:true},{headers});
  }
  const editing=input.action==="edit";
  const existing=input.action==="send_existing";
  const sendNow=input.action==="create_send"||existing;
  if((input.action!=="create"&&!editing&&!sendNow)||!uuid.test(input.business_id||""))throw new ApiError("Negocio inválido.");
  if(sendNow&&(!Number.isSafeInteger(input.expected_total_cents)||Number(input.expected_total_cents)<0||(input.audience_hash!=null&&!/^[a-f0-9]{32}$/.test(input.audience_hash))))
   throw new ApiError("No se ha podido confirmar el precio de la campaña.");
  if(sendNow){
   for(const channel of input.channels||[]){
    if(channel==="push"&&!pushConfigured())throw new ApiError("Las notificaciones push no están disponibles.",503);
    if(channel==="email"&&!(process.env.LP_ENABLE_MARKETING_SEND==="true"&&smtpReady()&&process.env.NEXT_PUBLIC_SITE_URL))
     throw new ApiError("El correo no está disponible.",503);
    if(channel==="whatsapp"&&!(process.env.LP_ENABLE_WHATSAPP_SEND==="true"&&
      process.env.WHATSAPP_ACCESS_TOKEN&&process.env.WHATSAPP_PHONE_NUMBER_ID&&process.env.WHATSAPP_MARKETING_TEMPLATE))
     throw new ApiError("WhatsApp no está disponible.",503);
   }
  }
  let title=input.title?.trim()||"",preview=input.preview?.trim()||"",details=input.details?.trim()||"";
  let terms=input.terms?.trim()||"";const kind=input.kind||"offer";
  const channels=[...new Set(input.channels||[])];
  if((!existing&&(title.length<3||title.length>50||preview.length<3||preview.length>120||
    details.length<3||details.length>6000||terms.length>1500))||
    channels.length<1||channels.length>3||channels.some(ch=>!["email","whatsapp","push"].includes(ch)))
    throw new ApiError("Revisa el título (50), resumen (120), descripción (6000) y canales.");
  if(!["offer","news","notice"].includes(kind))throw new ApiError("Tipo de campaña inválido.");
  const beginning=input.valid_from||null,expiry=input.valid_until||null;
  const dateValid=(value:string)=>/^\d{4}-\d{2}-\d{2}$/.test(value)&&
   !Number.isNaN(Date.parse(value))&&new Date(value).toISOString().slice(0,10)===value;
  if(beginning&&!dateValid(beginning))throw new ApiError("La fecha de inicio no es válida.");
  if(beginning&&expiry&&beginning>expiry)throw new ApiError("El inicio no puede ser posterior al fin.");
  if(expiry){
   if(!dateValid(expiry)||expiry<new Date().toISOString().slice(0,10))
    throw new ApiError("La fecha de caducidad no es válida.");
  }
  const image=imagePath(input.image_url,new URL(request.url).origin,input.business_id!);
  validateInlineCampaignImages(details,new URL(request.url).origin,input.business_id!);
  if(editing){
   if(!uuid.test(input.offer_id||""))throw new ApiError("Campaña inválida.");
   await asActor(actor,async client=>client.query("SELECT public.edit_manual_offer($1::uuid,$2::uuid,$3::jsonb)",[input.business_id,input.offer_id,JSON.stringify({...input,title,preview,details,terms,kind,image_url:image,channels,template_name:process.env.WHATSAPP_MARKETING_TEMPLATE||null,template_language:process.env.WHATSAPP_TEMPLATE_LANGUAGE||"es_MX"})]));
   return Response.json({id:input.offer_id},{headers});
  }
  const created=await asActor(actor,async client=>{
   const can=await client.query<{allowed:boolean}>(
    "SELECT public.is_business_manager($1::uuid) AS allowed",[input.business_id]);
   if(!can.rows[0]?.allowed)throw new ApiError("No tienes permiso para crear ofertas de este negocio.",403);
   let id:string;
   if(existing){
    if(!uuid.test(input.offer_id||""))throw new ApiError("Campaña inválida.");
    const old=await client.query<{id:string;title:string;preview:string;details:string;terms:string;push_campaign_id:string|null}>("SELECT o.id,o.title,coalesce(g.action_message,o.preview) AS preview,coalesce(g.action_message,o.details) AS details,o.terms,o.push_campaign_id FROM public.business_offers o CROSS JOIN LATERAL public.manager_growth_offer(o.id) g WHERE o.id=$1::uuid AND o.business_id=$2::uuid AND o.archived_at IS NULL AND NOT EXISTS(SELECT 1 FROM public.automation_rules r WHERE r.offer_id=o.id) FOR UPDATE OF o",[input.offer_id,input.business_id]);
    const row=old.rows[0];if(!row||row.push_campaign_id||(await client.query("SELECT 1 FROM public.marketing_campaigns WHERE offer_id=$1::uuid LIMIT 1",[row?.id])).rowCount)throw new ApiError("Esta campaña ya tiene envíos o no está disponible.");
    id=row.id;title=row.title;preview=row.preview.slice(0,120);details=row.details;terms=row.terms;
    await client.query("UPDATE public.business_offers SET preview=$1,details=$2 WHERE id=$3::uuid",[preview,details,id]);
   }else{
   const o=await client.query<{id:string}>(
    "INSERT INTO public.business_offers(business_id,created_by,title,preview,details,terms,image_url,valid_from,valid_until,kind) "+
    "VALUES($1::uuid,$2::uuid,$3,$4,$5,$6,$7,$8::date,$9::date,$10) RETURNING id",
    [input.business_id,actor.id,title,preview,details,terms,image,beginning,expiry,kind]);
   id=o.rows[0].id;
   if(input.incentive!=null){
    if(typeof input.incentive!=="object"||Array.isArray(input.incentive))throw new ApiError("Incentivo inválido.");
    const inc=input.incentive as Record<string,unknown>;
    const start=beginning||new Date().toISOString().slice(0,10);
    const end=expiry||new Date(Date.now()+30*86400000).toISOString().slice(0,10);
    await client.query("SELECT public.growth_manage($1::uuid,$2::jsonb)",[input.business_id,JSON.stringify({...inc,action:"create",title,offer_id:id,start,end})]);
   }
   }
   if(input.audience!=null){
    if(typeof input.audience!=="object"||Array.isArray(input.audience))throw new ApiError("Audiencia inválida.");
    await client.query(existing?"SELECT public.ensure_offer_audience($1::uuid,$2::jsonb)":"SELECT public.save_offer_audience($1::uuid,$2::jsonb)",[id,JSON.stringify(input.audience)]);
   }
   const prepared:Channel[]=[];
   for(const channel of channels){
    if(channel==="push"){
     const p=await client.query<{value:string}>(
      "SELECT public.business_save_push_campaign($1::uuid,$2::text,$3::text,NULL::uuid) AS value",
      [input.business_id,title,preview]);
     await client.query("UPDATE public.business_offers SET push_campaign_id=$1::uuid WHERE id=$2::uuid",
      [p.rows[0].value,id]);
    }else{
     const body=channel==="email"?(details+(terms?"\n\nCondiciones: "+terms:"")):preview;
     await client.query(
      "INSERT INTO public.marketing_campaigns(business_id,created_by,subject,body_text,channel,status,template_name,template_language,offer_id) "+
      "VALUES($1::uuid,$2::uuid,$3,$4,$5,'draft',$6,$7,$8::uuid)",
      [input.business_id,actor.id,title,body,channel,
       channel==="whatsapp"?(process.env.WHATSAPP_MARKETING_TEMPLATE||null):null,
       channel==="whatsapp"?(process.env.WHATSAPP_TEMPLATE_LANGUAGE||"es_MX"):null,id]);
    }
    prepared.push(channel);
   }
   if(sendNow){
    // Crear y confirmar en la misma transacción: si el precio cambia, no queda
    // un borrador que requiera una segunda confirmación.
    await client.query("SELECT public.confirm_offer_campaign($1::uuid,$2::bigint,$3::text)",[id,input.expected_total_cents,input.audience_hash||null]);
    const marketing=await client.query<{id:string;channel:Channel;status:string;recipient_count:number;sent_count:number;failed_count:number}>(
     "SELECT id,channel,status,recipient_count,sent_count,failed_count FROM public.marketing_campaigns WHERE offer_id=$1::uuid",[id]);
    const push=await client.query<{id:string;channel:Channel;status:string;recipient_count:number;sent_count:number;failed_count:number}>(
     "SELECT p.id,'push'::text AS channel,p.status,p.recipient_count,p.sent_count,p.failed_count FROM public.push_campaigns p JOIN public.business_offers o ON o.push_campaign_id=p.id WHERE o.id=$1::uuid",[id]);
    return {id,channels:prepared,campaigns:[...marketing.rows,...push.rows],confirmed:true};
   }
   return {id,channels:prepared};
  });
  // asActor has committed the authorised queue. Start the actual Web Push
  // delivery here, even if the browser closes before its next request.
  if(sendNow&&created.campaigns){
   const push=created.campaigns.find(c=>c.channel==="push"&&["queued","sending"].includes(c.status));
   if(push){
    try{await dispatchCampaignPush(push.id,created.id,1);}
    catch{console.warn("Campaña push confirmada: entrega pendiente de reanudación");}
    // Keep the original confirmed response if a status refresh is unavailable.
    try{
     const latest=await asActor(actor,async client=>(await client.query<typeof push>(
      "SELECT id,'push'::text AS channel,status,recipient_count,sent_count,failed_count FROM public.push_campaigns WHERE id=$1::uuid",[push.id])).rows[0]);
     if(latest)Object.assign(push,latest);
    }catch{console.warn("No se pudo actualizar el estado de la campaña push");}
   }
  }
  return Response.json(created,{status:201,headers});
 }catch(error){return responseError(error);}
}
