import {actorFromRequest,asActor,checkOrigin,responseError,ApiError} from "@/lib/server/db";
export const runtime="nodejs";export const dynamic="force-dynamic";
const uuid=/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i;
const headers={"Cache-Control":"no-store"};
export async function GET(request:Request){
 try{const params=new URL(request.url).searchParams,slug=params.get("slug");
  if(slug!==null&&!params.has("business")){if(!slug||slug.length>180)throw new ApiError("Negocio inválido.");const value=await asActor(null,async c=>(await c.query("SELECT public.public_business_hours($1::text) AS value",[slug])).rows[0].value);return Response.json({hours:value},{headers});}
  const actor=await actorFromRequest(request);if(!actor)throw new ApiError("Inicia sesión.",401);
  const business=params.get("business")||"";if(!uuid.test(business))throw new ApiError("Negocio inválido.");
  const value=await asActor(actor,async c=>(await c.query("SELECT public.business_hours_read($1::uuid) AS value",[business])).rows[0].value);
  return Response.json(value,{headers});
 }catch(e){return responseError(e)}
}
export async function POST(request:Request){
 try{checkOrigin(request);const actor=await actorFromRequest(request);if(!actor)throw new ApiError("Inicia sesión.",401);
  const raw=await request.text();if(new TextEncoder().encode(raw).length>260000)throw new ApiError("Horario demasiado grande.",413);
  const input=JSON.parse(raw);if(typeof input.business!=="string"||!uuid.test(input.business)||!Number.isSafeInteger(input.version)||input.version<0||input.version>2147483646||!input.document||typeof input.document!=="object"||Array.isArray(input.document))throw new ApiError("Horario inválido.");
  const value=await asActor(actor,async c=>(await c.query("SELECT public.business_hours_save($1::uuid,$2::int,$3::jsonb) AS value",[input.business,input.version,JSON.stringify(input.document)])).rows[0].value);
  return Response.json(value,{headers});
 }catch(e){return responseError(e)}
}
