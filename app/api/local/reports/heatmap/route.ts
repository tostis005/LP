import {actorFromRequest,asActor,responseError,ApiError} from "@/lib/server/db";
export const runtime="nodejs";export const dynamic="force-dynamic";
export async function GET(request:Request){
 try{const actor=await actorFromRequest(request);if(!actor)throw new ApiError("Inicia sesión.",401);
  const p=new URL(request.url).searchParams,business=p.get("business")||"",days=Number(p.get("days"));
  if(!/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i.test(business)||![7,30,90].includes(days))throw new ApiError("Filtros inválidos.");
  const value=await asActor(actor,async c=>{
   if(p.has("weekday")||p.has("hour")){
    const weekday=Number(p.get("weekday")),hour=Number(p.get("hour")),offset=Number(p.get("offset")||0);
    if(!p.has("weekday")||!p.has("hour")||!Number.isInteger(weekday)||weekday<1||weekday>7||!Number.isInteger(hour)||hour<0||hour>23||!Number.isInteger(offset)||offset<0||offset>1000000)throw new ApiError("Franja inválida.");
    return (await c.query("SELECT public.manager_business_heatmap_details($1::uuid,$2::int,$3::int,$4::int,$5::boolean,$6::int) AS value",[business,days,weekday,hour,p.get("outside")==="true",offset])).rows[0].value;
   }
   return (await c.query("SELECT public.manager_business_heatmap($1::uuid,$2::int) AS value",[business,days])).rows[0].value;
  });
  return Response.json(value,{headers:{"Cache-Control":"no-store"}});
 }catch(e){return responseError(e)}
}
