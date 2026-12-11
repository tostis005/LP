import {parseReportRange} from "@/lib/server/report-range";
import {actorFromRequest,asActor,responseError,ApiError} from "@/lib/server/db";
export const runtime="nodejs";export const dynamic="force-dynamic";
export async function GET(request:Request){
 try{const actor=await actorFromRequest(request);if(!actor)throw new ApiError("Inicia sesión.",401);
  const p=new URL(request.url).searchParams,business=p.get("business")||"",days=Number(p.get("days"));
  const range=parseReportRange(p.get("from"),p.get("to"),days);
  if(!/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i.test(business)||(!range&&![7,30,90].includes(days)))throw new ApiError("Filtros inválidos.");
  const scope=p.get("locations");let ids:string|null=null;
  if(scope!==null){try{const v=JSON.parse(scope);if(!Array.isArray(v)||v.length>500||!v.every(x=>typeof x==="string"&&/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i.test(x)))throw Error();ids=JSON.stringify(v)}catch{throw new ApiError("Sucursales inválidas.")}}
  const value=await asActor(actor,async c=>{
   if(p.has("weekday")||p.has("hour")){
    const weekday=Number(p.get("weekday")),hour=Number(p.get("hour")),offset=Number(p.get("offset")||0);
    if(!p.has("weekday")||!p.has("hour")||!Number.isInteger(weekday)||weekday<1||weekday>7||!Number.isInteger(hour)||hour<0||hour>23||!Number.isInteger(offset)||offset<0||offset>1000000)throw new ApiError("Franja inválida.");
    if(range)return (await c.query("SELECT public.manager_business_heatmap_details_locations_range($1::uuid,$2::int,$3::int,$4::int,$5::boolean,$6::int,$7::jsonb,$8::date,$9::date) AS value",[business,days,weekday,hour,p.get("outside")==="true",offset,ids,range.from,range.to])).rows[0].value;
    return (await c.query(ids===null?"SELECT public.manager_business_heatmap_details($1::uuid,$2::int,$3::int,$4::int,$5::boolean,$6::int) AS value":"SELECT public.manager_business_heatmap_details_locations($1::uuid,$2::int,$3::int,$4::int,$5::boolean,$6::int,$7::jsonb) AS value",ids===null?[business,days,weekday,hour,p.get("outside")==="true",offset]:[business,days,weekday,hour,p.get("outside")==="true",offset,ids])).rows[0].value;
   }
   if(range)return (await c.query("SELECT public.manager_business_heatmap_locations_range($1::uuid,$2::int,$3::jsonb,$4::date,$5::date) AS value",[business,days,ids,range.from,range.to])).rows[0].value;
   return (await c.query(ids===null?"SELECT public.manager_business_heatmap($1::uuid,$2::int) AS value":"SELECT public.manager_business_heatmap_locations($1::uuid,$2::int,$3::jsonb) AS value",ids===null?[business,days]:[business,days,ids])).rows[0].value;
  });
  return Response.json(value,{headers:{"Cache-Control":"no-store"}});
 }catch(e){return responseError(e)}
}
