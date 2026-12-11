import {parseReportRange} from "@/lib/server/report-range";
import {actorFromRequest,asActor,checkOrigin,responseError,ApiError} from "@/lib/server/db";
import {safeProfileUrl} from "@/lib/business-profile";
export const runtime="nodejs";export const dynamic="force-dynamic";
const headers={"Cache-Control":"private, no-store, max-age=0","Pragma":"no-cache"};
const uuid=/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i;
function slugValue(v:unknown){if(typeof v!=="string"||!v||v.length>180||!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(v))throw new ApiError("Negocio inválido.");return v}
function businessValue(v:unknown){if(typeof v!=="string"||!uuid.test(v))throw new ApiError("Negocio inválido.");return v}
function coordinate(v:unknown){return typeof v==="number"&&Number.isFinite(v)?v:null}
export async function GET(request:Request){
 try{const p=new URL(request.url).searchParams;
  if(p.has("slug")&&!p.has("business")){const slug=slugValue(p.get("slug"));const profile=await asActor(null,async c=>(await c.query("SELECT public.profile_extras_public($1) AS v",[slug])).rows[0].v);return Response.json({profile},{headers})}
  const actor=await actorFromRequest(request);if(!actor)throw new ApiError("Inicia sesión.",401);
  const business=businessValue(p.get("business")),days=Number(p.get("days")||30);
  const range=parseReportRange(p.get("from"),p.get("to"),days);
  if(range){const v=await asActor(actor,async c=>(await c.query("SELECT public.profile_stats_range($1::uuid,$2::int,$3::date,$4::date) AS v",[business,days,range.from,range.to])).rows[0].v);return Response.json(v,{headers})}
  const v=await asActor(actor,async c=>(await c.query(p.has("days")?"SELECT public.profile_stats($1::uuid,$2::int) AS v":"SELECT public.profile_extras_read($1::uuid) AS v",p.has("days")?[business,days]:[business])).rows[0].v);
  return Response.json(v,{headers});
 }catch(e){return responseError(e)}
}
export async function POST(request:Request){
 try{checkOrigin(request);const raw=await request.text();if(new TextEncoder().encode(raw).length>65000)throw new ApiError("Solicitud demasiado grande.",413);
 const x=JSON.parse(raw);if(!x||typeof x!=="object")throw new ApiError("Solicitud inválida.");
 if(x.action==="event"){const slug=slugValue(x.slug);if(typeof x.event!=="string"||x.event.length>45)throw new ApiError("Evento inválido.");await asActor(null,c=>c.query("SELECT public.profile_track($1,$2)",[slug,x.event]));return Response.json({ok:true},{headers})}
 const actor=await actorFromRequest(request);
 if(x.action==="wifi"){const slug=slugValue(x.slug);const wifi=await asActor(actor,async c=>(await c.query("SELECT public.profile_wifi_access($1,$2,$3,$4) AS v",[slug,coordinate(x.lat),coordinate(x.lng),coordinate(x.accuracy)])).rows[0].v);if(!wifi)return Response.json({error:"No cumples los requisitos de acceso a esta red."},{status:403,headers});return Response.json(wifi,{headers})}
 if(x.action!=="save"||!actor)throw new ApiError("Inicia sesión.",401);
 const business=businessValue(x.business);if(!Number.isSafeInteger(x.version)||x.version<0||x.version>=2147483647||!Array.isArray(x.document?.links))throw new ApiError("Configuración inválida.");
 for(const link of x.document.links){if(!link||typeof link.url!=="string")throw new ApiError("Enlace inválido.");const url=safeProfileUrl(link.url);if(!url)throw new ApiError("Utiliza una dirección HTTP o HTTPS válida.");link.url=url}
 const result=await asActor(actor,async c=>(await c.query("SELECT public.profile_extras_save($1::uuid,$2::int,$3::jsonb) AS v",[business,x.version,JSON.stringify(x.document)])).rows[0].v);
 return Response.json(result,{headers});
 }catch(e){return responseError(e)}
}
