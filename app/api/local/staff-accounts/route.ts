import {actorFromRequest,asActor,checkOrigin,responseError,ApiError} from "@/lib/server/db";
import {hashPassword,rateLimit} from "@/lib/server/auth";
export const runtime="nodejs";
const uuid=/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i;
function id(v:unknown){if(typeof v!=="string"||!uuid.test(v))throw new ApiError("Identificador inválido.");return v}
function password(v:unknown){if(typeof v!=="string"||v.length<10||v.length>128)throw new ApiError("La contraseña debe tener entre 10 y 128 caracteres.");return v}
export async function POST(request:Request){
 try{
  checkOrigin(request);const actor=await actorFromRequest(request);if(!actor)throw new ApiError("Inicia sesión.",401);
  const raw=await request.text();if(raw.length>8000)throw new ApiError("Solicitud demasiado larga.",413);
  const x=JSON.parse(raw),business=id(x.business),action=x.action;
  await rateLimit("managed-staff:"+actor.id,60,15);
  if(action==="cancel"){
   await asActor(actor,c=>c.query("SELECT public.cancel_staff_invitation($1::uuid,$2::uuid)",[business,id(x.invitation)]));
   return Response.json({ok:true},{headers:{"Cache-Control":"no-store"}});
  }
  await asActor(actor,async c=>{if(!(await c.query("SELECT public.is_business_manager($1::uuid) OR public.is_platform_admin() AS allowed",[business])).rows[0]?.allowed)throw new ApiError("No autorizado.",403)});
  if(action==="location"){
   await asActor(actor,c=>c.query("SELECT public.set_staff_location($1::uuid,$2::uuid,$3::uuid)",[business,id(x.user),x.location==null?null:id(x.location)]));
   return Response.json({ok:true},{headers:{"Cache-Control":"no-store"}});
  }
  if(action==="reset"){
   const hash=await hashPassword(password(x.password));
   await asActor(actor,c=>c.query("SELECT public.reset_managed_business_staff($1::uuid,$2::uuid,$3)",[business,id(x.user),hash]));
   return Response.json({ok:true},{headers:{"Cache-Control":"no-store"}});
  }
  if(action!=="create")throw new ApiError("Acción inválida.");
  const alias=String(x.alias||"").trim().toLowerCase().replace(/@equipo\.kreyvi\.invalid$/,""),name=String(x.name||"").trim(),role=x.role;
  if(!/^[a-z0-9][a-z0-9._-]{2,63}$/.test(alias)||name.length<2||name.length>120||!["employee","manager"].includes(role))throw new ApiError("Revisa el nombre, usuario y tipo de acceso.");
  const hash=await hashPassword(password(x.password)),invitation=x.invitation==null?null:id(x.invitation);
  const location=x.location==null?null:id(x.location);
  if(role!=="employee"&&location!==null)throw new ApiError("Los responsables tienen acceso global.");
  const saved=await asActor(actor,async c=>{const saved=(await c.query("SELECT public.provision_business_staff($1::uuid,$2,$3,$4,$5,$6::uuid) AS saved",[business,alias,name,role,hash,invitation])).rows[0].saved;
   if(role==="employee"&&location!==null)await c.query("SELECT public.set_staff_location($1::uuid,$2::uuid,$3::uuid)",[business,saved.id,location]);return saved;});
  return Response.json({ok:true,saved},{status:201,headers:{"Cache-Control":"no-store"}});
 }catch(e){return responseError(e)}
}
