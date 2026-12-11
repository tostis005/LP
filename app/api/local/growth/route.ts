import {parseReportRange} from "@/lib/server/report-range";
import {actorFromRequest,asActor,checkOrigin,responseError,ApiError} from "@/lib/server/db";
export const runtime="nodejs";
export const dynamic="force-dynamic";
const uuid=/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i;
function id(v:unknown){if(typeof v!=="string"||!uuid.test(v))throw new ApiError("Identificador inválido.");return v;}
export async function POST(request:Request){
 try{
  checkOrigin(request);const actor=await actorFromRequest(request);if(!actor)throw new ApiError("Inicia sesión.",401);
  const raw=await request.text();if(raw.length>10000)throw new ApiError("Solicitud demasiado larga.",413);
  const x=JSON.parse(raw);const value=await asActor(actor,async c=>{
   if((await c.query("SELECT public.crm_is_marketing() AS marketing")).rows[0]?.marketing)throw new ApiError("No autorizado.",403);
   if(x.scope==="wallet"&&x.action==="list")return (await c.query("SELECT public.customer_rewards_wallet() AS value")).rows[0].value;
   if(x.scope==="staff_milestone"&&["lookup","redeem"].includes(x.action))return (await c.query("SELECT public.staff_reward_milestone_qr($1::uuid,$2::boolean) AS value",[id(x.token),x.action==="redeem"])).rows[0].value;
   if(x.scope==="owner")return (await c.query("SELECT public.growth_manage($1::uuid,$2::jsonb) AS value",[id(x.business),JSON.stringify(x)])).rows[0].value;
   if(x.scope==="customer"&&["list","claim","invite","link_open","link_dismiss"].includes(x.action))return (await c.query("SELECT public.growth_customer($1::uuid,$2::text,$3::uuid) AS value",[id(x.membership),x.action,x.action==="list"?null:id(x.campaign)])).rows[0].value;
   if(x.scope==="join")return (await c.query("SELECT public.growth_join($1::uuid,$2::uuid) AS value",[id(x.business),id(x.code)])).rows[0].value;
   if(x.scope==="staff"&&["lookup","redeem"].includes(x.action))return (await c.query("SELECT public.growth_staff($1::uuid,$2::boolean) AS value",[id(x.token),x.action==="redeem"])).rows[0].value;
   if(x.scope==="report"&&(x.from!=null||x.to!=null)){const range=parseReportRange(x.from,x.to,x.days);if(range)return (await c.query("SELECT public.growth_report_range($1::uuid,$2::int,$3::date,$4::date) AS value",[id(x.business),x.days,range.from,range.to])).rows[0].value;}
   if(x.scope==="report"&&[7,30,90].includes(x.days))return (await c.query("SELECT public.growth_report($1::uuid,$2::int) AS value",[id(x.business),x.days])).rows[0].value;
   throw new ApiError("Acción inválida.");
  });return Response.json({value},{headers:{"Cache-Control":"no-store"}});
 }catch(e){return responseError(e)}
}
