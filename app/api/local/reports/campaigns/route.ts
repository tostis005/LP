import {parseReportRange} from "@/lib/server/report-range";
import {actorFromRequest,asActor,responseError,ApiError} from "@/lib/server/db";
export const runtime="nodejs";
export const dynamic="force-dynamic";
export async function GET(request:Request){
 try{
  const actor=await actorFromRequest(request);if(!actor)throw new ApiError("Inicia sesión.",401);
  const params=new URL(request.url).searchParams,business=params.get("business")||"",days=Number(params.get("days"));
  const range=parseReportRange(params.get("from"),params.get("to"),days);
  if(!/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(business)||(!range&&![7,30,90].includes(days)))throw new ApiError("Filtros no válidos.");
  const rows=await asActor(actor,async client=>(await client.query(range?"SELECT * FROM public.manager_campaign_performance_range($1::uuid,$2::int,$3::date,$4::date)":"SELECT * FROM public.manager_campaign_performance($1::uuid,$2::int)",range?[business,days,range.from,range.to]:[business,days])).rows);
  return Response.json({rows},{headers:{"Cache-Control":"no-store"}});
 }catch(e){return responseError(e)}
}
