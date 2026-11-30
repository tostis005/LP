import {actorFromRequest,asActor,checkOrigin,responseError,ApiError} from "@/lib/server/db";
export const runtime="nodejs";export const dynamic="force-dynamic";
const uuid=/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i;
const headers={"Cache-Control":"no-store"};
export async function GET(request:Request){
 try{
  const params=new URL(request.url).searchParams,business=params.get("business"),slug=params.get("slug");
  if(slug!==null&&business===null){
   if(!slug||slug.length>180)throw new ApiError("Negocio inválido.");
   const value=await asActor(null,async c=>(await c.query("SELECT public.public_business_menu($1::text) AS value",[slug])).rows[0].value);
   return Response.json({menu:value},{headers});
  }
  if(!business||!uuid.test(business)||slug!==null)throw new ApiError("Negocio inválido.");
  const actor=await actorFromRequest(request);if(!actor)throw new ApiError("Inicia sesión.",401);
  const value=await asActor(actor,async c=>(await c.query("SELECT public.owner_business_menu($1::uuid) AS value",[business])).rows[0].value);
  return Response.json(value,{headers});
 }catch(e){return responseError(e)}
}
export async function POST(request:Request){
 try{
  checkOrigin(request);const actor=await actorFromRequest(request);if(!actor)throw new ApiError("Inicia sesión.",401);
  const raw=await request.text();if(new TextEncoder().encode(raw).length>760000)throw new ApiError("Carta demasiado grande.",413);
  const input=JSON.parse(raw);
  if(input?.action==="load_demo"){
   if(typeof input.business!=="string"||!uuid.test(input.business)||!Number.isSafeInteger(input.version)||input.version<0||input.version>2147483646)throw new ApiError("Carta inválida.");
   const value=await asActor(actor,async c=>(await c.query("SELECT public.admin_load_noma_bilingual_menu($1::uuid,$2::int) AS value",[input.business,input.version])).rows[0].value);
   return Response.json(value,{headers});
  }
  if(typeof input.business!=="string"||!uuid.test(input.business)||!Number.isSafeInteger(input.version)||input.version<0||input.version>2147483646||!input.document||typeof input.document!=="object"||Array.isArray(input.document))throw new ApiError("Carta inválida.");
  const value=await asActor(actor,async c=>(await c.query("SELECT public.save_business_menu($1::uuid,$2::int,$3::jsonb) AS value",[input.business,input.version,JSON.stringify(input.document)])).rows[0].value);
  return Response.json(value,{headers});
 }catch(e){return responseError(e)}
}
