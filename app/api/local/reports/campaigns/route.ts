import {actorFromRequest,asActor,responseError,ApiError} from "@/lib/server/db";
export const runtime="nodejs";
export const dynamic="force-dynamic";
export async function GET(request:Request){
 try{
  const actor=await actorFromRequest(request);if(!actor)throw new ApiError("Inicia sesión.",401);
  const params=new URL(request.url).searchParams,business=params.get("business")||"",days=Number(params.get("days"));
  if(!/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(business)||![7,30,90].includes(days))throw new ApiError("Filtros no válidos.");
  const rows=await asActor(actor,async client=>(await client.query("SELECT * FROM public.manager_campaign_performance($1::uuid,$2::int)",[business,days])).rows);
  return Response.json({rows},{headers:{"Cache-Control":"no-store"}});
 }catch(e){return responseError(e)}
}
