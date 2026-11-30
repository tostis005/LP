import {actorFromRequest,asActor,responseError,ApiError} from "@/lib/server/db";
import {pushConfigured} from "@/lib/server/web-push";
import {smtpReady} from "@/lib/server/auth";
import type {AudiencePrice} from "@/lib/campaign-audience";
export const runtime="nodejs";
export const dynamic="force-dynamic";
const uuid=/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i;
export async function GET(request:Request){
 try{
  const actor=await actorFromRequest(request);if(!actor)throw new ApiError("Inicia sesión.",401);
  const params=new URL(request.url).searchParams,business=params.get("business")||"",offer=params.get("offer_id"),raw=params.get("audience");
  if(!uuid.test(business)||(offer&&!uuid.test(offer)))throw new ApiError("Negocio o campaña inválidos.");
  if(raw&&raw.length>5000)throw new ApiError("Audiencia demasiado larga.",413);
  const config=raw?JSON.parse(raw):null;
  const q=await asActor(actor,async client=>{
   const quote=(await client.query<{value:AudiencePrice}>("SELECT public.campaign_audience_preview($1::uuid,$2::jsonb,$3::uuid) AS value",[business,config?JSON.stringify(config):null,offer])).rows[0].value;
   quote.monthly_budget=(await client.query<{value:AudiencePrice["monthly_budget"]}>("SELECT public.manager_communication_budget($1::uuid,'get',NULL) AS value",[business])).rows[0].value;
   return quote;
  });
  const ready={email:process.env.LP_ENABLE_MARKETING_SEND==="true"&&smtpReady()&&!!process.env.NEXT_PUBLIC_SITE_URL,
   whatsapp:process.env.LP_ENABLE_WHATSAPP_SEND==="true"&&!!process.env.WHATSAPP_ACCESS_TOKEN&&!!process.env.WHATSAPP_PHONE_NUMBER_ID&&!!process.env.WHATSAPP_MARKETING_TEMPLATE,push:pushConfigured()};
  for(const ch of ["email","whatsapp","push"] as const){const rate=q.channels[ch];rate.enabled=ready[ch]&&rate.unit_price_cents!==null;}
  return Response.json(q,{headers:{"Cache-Control":"no-store"}});
 }catch(e){return responseError(e)}
}
