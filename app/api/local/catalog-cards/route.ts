import {actorFromRequest,asActor,checkOrigin,responseError,ApiError} from "@/lib/server/db";
import {showcaseById} from "@/lib/showcase-directory";
export const runtime="nodejs";
export const dynamic="force-dynamic";
const headers={"Cache-Control":"no-store"};
const valid=(value:unknown):value is string=>typeof value==="string"&&showcaseById.has(value);
async function list(request:Request,mutation?:{action:"add"|"remove"|"import";ids:string[];expectedUser:unknown}){
 const actor=await actorFromRequest(request);if(!actor)throw new ApiError("Inicia sesión.",401);
 if(mutation&&mutation.expectedUser!==actor.id)throw new ApiError("La cuenta ha cambiado. Vuelve a abrir la ficha.",409);
 return asActor(actor,async client=>{
  if(mutation?.action==="remove")await client.query("DELETE FROM public.customer_catalog_cards WHERE customer_id=$1::uuid AND catalog_id=$2",[actor.id,mutation.ids[0]]);
  else if(mutation?.ids.length)await client.query("INSERT INTO public.customer_catalog_cards(customer_id,catalog_id) SELECT $1::uuid,unnest($2::text[]) ON CONFLICT DO NOTHING",[actor.id,mutation.ids]);
  const result=await client.query<{catalog_id:string}>("SELECT catalog_id FROM public.customer_catalog_cards WHERE customer_id=$1::uuid ORDER BY created_at DESC,catalog_id",[actor.id]);
  return {userId:actor.id,ids:result.rows.map(row=>row.catalog_id).filter(valid)};
 });
}
export async function GET(request:Request){try{return Response.json(await list(request),{headers})}catch(e){return responseError(e)}}
export async function POST(request:Request){
 try{checkOrigin(request);const raw=await request.text();if(raw.length>24000)throw new ApiError("Solicitud demasiado larga.",413);
 const value=JSON.parse(raw) as {action?:string;id?:unknown;ids?:unknown;expectedUser?:unknown};
 if(value.action==="import"){
  if(!Array.isArray(value.ids)||value.ids.length>100||!value.ids.every(valid))throw new ApiError("Tarjetas inválidas.");
  return Response.json(await list(request,{action:"import",ids:[...new Set(value.ids)],expectedUser:value.expectedUser}),{headers});
 }
 if((value.action!=="add"&&value.action!=="remove")||!valid(value.id))throw new ApiError("Tarjeta inválida.");
 return Response.json(await list(request,{action:value.action,ids:[value.id],expectedUser:value.expectedUser}),{headers});
 }catch(e){return responseError(e)}
}
