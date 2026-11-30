import {actorFromRequest,asActor,ApiError,checkOrigin,responseError} from "@/lib/server/db";
export const runtime="nodejs";
export async function POST(request:Request){try{
 checkOrigin(request);const actor=await actorFromRequest(request);if(!actor)throw new ApiError("Inicia sesión.",401);
 const raw=await request.text();if(raw.length>1000)throw new ApiError("Solicitud demasiado larga.",413);
 const v=JSON.parse(raw);
 const data=await asActor(actor,async c=>{
  if(v.action==="observe"||v.action==="status")return (await c.query("SELECT public.customer_install_stamp($1::boolean) AS value",[v.action==="observe"&&v.installed===true])).rows[0].value;
  if(!["get","set"].includes(v.action)||typeof v.business!=="string"||!/^[a-f0-9-]{36}$/i.test(v.business)||(v.action==="set"&&typeof v.enabled!=="boolean"))throw new ApiError("Datos inválidos.");
  return (await c.query("SELECT public.admin_install_stamp_promotion($1::uuid,$2::boolean) AS value",[v.business,v.action==="set"?v.enabled:null])).rows[0].value;
 });
 return Response.json(data,{headers:{"Cache-Control":"no-store"}});
}catch(e){return responseError(e)}}
