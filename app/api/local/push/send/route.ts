import {actorFromRequest,asActor,checkOrigin,responseError,ApiError} from "@/lib/server/db";
import {pushConfigured} from "@/lib/server/web-push";
import {dispatchCampaignPush} from "@/lib/server/campaign-push";
export const runtime="nodejs";
export const dynamic="force-dynamic";

export async function POST(request:Request){
 try{
  checkOrigin(request);
  const actor=await actorFromRequest(request);
  if(!actor)throw new ApiError("Necesitas iniciar sesión.",401);
  if(!pushConfigured())throw new ApiError("Push no está configurado.",503);
  const text=await request.text();
  if(text.length>250)throw new ApiError("Solicitud inválida.");
  const input=JSON.parse(text) as {campaign_id?:string};
  const id=input.campaign_id||"";
  if(!/^[a-f0-9-]{36}$/i.test(id))throw new ApiError("Campaña inválida.");
  const campaign=await asActor(actor,async client=>{
   const r=await client.query<{allowed:boolean;offer_id:string|null}>(
    "SELECT public.business_can_send_push_campaign($1::uuid) AS allowed, "+
    "(SELECT o.id FROM public.business_offers o WHERE o.push_campaign_id=$1::uuid) AS offer_id",[id]);
   return r.rows[0];
  });
  if(!campaign?.allowed)throw new ApiError("No autorizado para enviar esta campaña.",403);
  const {sent,failed}=await dispatchCampaignPush(id,campaign.offer_id,10);
  const status=await asActor(actor,async client=>(await client.query(
   "SELECT status,recipient_count,sent_count,failed_count FROM public.push_campaigns WHERE id=$1::uuid",
   [id])).rows[0] as {status:string;recipient_count:number;sent_count:number;failed_count:number}|undefined);
  return Response.json({sent,failed,campaign:status},{headers:{"Cache-Control":"no-store"}});
 }catch(e){return responseError(e);}
}
