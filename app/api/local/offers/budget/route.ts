import {actorFromRequest,asActor,checkOrigin,responseError,ApiError} from "@/lib/server/db";
export const runtime="nodejs";export const dynamic="force-dynamic";
const uuid=/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i;
async function manage(request:Request,save:boolean){
 try{
  const actor=await actorFromRequest(request);if(!actor)throw new ApiError("Inicia sesión.",401);
  let business=new URL(request.url).searchParams.get("business")||"",limit:number|null=null;
  if(save){checkOrigin(request);const raw=await request.text();if(raw.length>500)throw new ApiError("Solicitud demasiado grande.",413);
   const input=JSON.parse(raw);business=input.business;limit=input.limit_cents;
   if(limit!==null&&(!Number.isSafeInteger(limit)||limit<0||limit>100000000000))throw new ApiError("Presupuesto inválido.");}
  if(typeof business!=="string"||!uuid.test(business))throw new ApiError("Negocio inválido.");
  const value=await asActor(actor,async c=>(await c.query("SELECT public.manager_communication_budget($1::uuid,$2::text,$3::bigint) AS value",[business,save?"save":"get",limit])).rows[0].value);
  return Response.json(value,{headers:{"Cache-Control":"no-store"}});
 }catch(e){return responseError(e)}
}
export async function GET(request:Request){return manage(request,false)}
export async function POST(request:Request){return manage(request,true)}
