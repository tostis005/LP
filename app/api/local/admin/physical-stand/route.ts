import {actorFromRequest,asActor,checkOrigin,responseError,ApiError} from "@/lib/server/db";
import {DEMO_STAND_CODE} from "@/lib/demo-stand";
import type {PoolClient} from "pg";

export const runtime="nodejs";
export const dynamic="force-dynamic";
const headers={"Cache-Control":"no-store"};
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const eligible="b.active AND b.public_listing AND EXISTS (SELECT 1 FROM public.loyalty_programs p WHERE p.business_id=b.id)";
async function admin(c:PoolClient){
 if(!(await c.query<{allowed:boolean}>("SELECT public.is_platform_admin() AS allowed")).rows[0]?.allowed)throw new ApiError("Solo la administración puede gestionar el stand.",403);
}
async function read(c:PoolClient){
 const stand=(await c.query(
  "SELECT s.code,s.business_id,s.updated_at,b.name,b.slug,COALESCE(("+eligible+"),false) AS available "+
  "FROM public.physical_stands s LEFT JOIN public.businesses b ON b.id=s.business_id WHERE s.code=$1",
  [DEMO_STAND_CODE])).rows[0];
 if(!stand)throw new ApiError("El código del stand aún no está disponible.",404);
 const businesses=(await c.query("SELECT b.id,b.name,b.slug FROM public.businesses b WHERE "+eligible+" ORDER BY lower(b.name),b.slug")).rows;
 return {stand,businesses};
}

export async function GET(request:Request){
 try{
  const actor=await actorFromRequest(request);if(!actor)throw new ApiError("Inicia sesión.",401);
  const data=await asActor(actor,async c=>{await admin(c);return read(c)});
  return Response.json(data,{headers});
 }catch(e){return responseError(e)}
}

export async function POST(request:Request){
 try{
  checkOrigin(request);
  const actor=await actorFromRequest(request);if(!actor)throw new ApiError("Inicia sesión.",401);
  const raw=await request.text();if(raw.length>500)throw new ApiError("Solicitud demasiado larga.",413);
  const input:unknown=JSON.parse(raw);
  if(!input||typeof input!=="object"||!("businessId" in input))throw new ApiError("Selecciona un destino válido.");
  const businessId=input.businessId;
  if(businessId!==null&&(typeof businessId!=="string"||!uuid.test(businessId)))throw new ApiError("Selecciona un destino válido.");
  const data=await asActor(actor,async c=>{
   await admin(c);
   if(businessId!==null){
    const result=await c.query("SELECT b.id FROM public.businesses b WHERE b.id=$1::uuid AND "+eligible,[businessId]);
    if(!result.rowCount)throw new ApiError("El negocio debe estar activo, publicado y tener una tarjeta de fidelización.",409);
   }
   const saved=await c.query("UPDATE public.physical_stands SET business_id=$1::uuid,updated_at=now() WHERE code=$2 RETURNING code",[businessId,DEMO_STAND_CODE]);
   if(!saved.rowCount)throw new ApiError("El código del stand aún no está disponible.",404);
   return read(c);
  });
  return Response.json(data,{headers});
 }catch(e){return responseError(e)}
}
