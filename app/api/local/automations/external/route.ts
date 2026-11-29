import {actorFromRequest,asActor,checkOrigin,responseError,ApiError} from "@/lib/server/db";
import {automaticChannels} from "@/lib/server/automation-external";
export const runtime="nodejs";export const dynamic="force-dynamic";
const uuid=/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i;
export async function POST(request:Request){
 try{
 checkOrigin(request);const actor=await actorFromRequest(request);if(!actor)throw new ApiError("Inicia sesión.",401);
 const raw=await request.text();if(raw.length>3000)throw new ApiError("Solicitud demasiado grande.",413);
 const x=JSON.parse(raw);if(!uuid.test(x.business||""))throw new ApiError("Negocio inválido.");
 const ready=automaticChannels();
 if(x.action==="save"&&(!Array.isArray(x.channels)||!x.channels.length||x.channels.some((ch:string)=>!ready[ch as keyof typeof ready])))throw new ApiError("Canal no disponible.");
 const value=await asActor(actor,async c=>{
 if(x.action==="report"&&[7,30,90].includes(x.days))return (await c.query("SELECT public.automation_external_report($1::uuid,$2::int) AS value",[x.business,x.days])).rows[0].value;
 if(!uuid.test(x.offer||"")||!["get","save","pause"].includes(x.action))throw new ApiError("Acción inválida.");
 return (await c.query("SELECT public.automation_external_manage($1::uuid,$2::uuid,$3::jsonb) AS value",[x.business,x.offer,JSON.stringify(x)])).rows[0].value;
 });
 return Response.json({value,ready},{headers:{"Cache-Control":"no-store"}});
 }catch(e){return responseError(e)}
}
