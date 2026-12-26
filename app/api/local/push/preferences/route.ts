import {iosPrefix,iosToken,androidConfigured,androidPrefix,androidToken} from "@/lib/server/android-push";
import {actorFromRequest,asActor,authPool,checkOrigin,responseError,ApiError} from "@/lib/server/db";
import {trustedPushEndpoint} from "@/lib/server/web-push";
export const runtime="nodejs";
export const dynamic="force-dynamic";

export async function GET(request:Request){
 try{
  const actor=await actorFromRequest(request);
  if(!actor)throw new ApiError("Necesitas iniciar sesión.",401);
  const data=await asActor(actor,async client=>{
   const [r,p]=await Promise.all([
    client.query("SELECT p.* FROM public.customer_push_preferences() p JOIN public.businesses b ON b.id=p.business_id WHERE b.active AND b.slug NOT IN ('interno-cafe-noma','interno-brunch-club','interno-barba-norte','interno-studio-verde','interno-taco-lumbre','interno-pan-mar','interno-dulce-frontera','interno-punto-fit','interno-lavanda-spa','interno-marea-pets') AND EXISTS (SELECT 1 FROM public.loyalty_memberships m WHERE m.customer_id=$1::uuid AND m.business_id=p.business_id AND NOT m.customer_hidden)",[actor.id]),
    client.query("SELECT push_opted_in FROM public.marketing_consents WHERE customer_id=$1 AND business_id IS NULL",[actor.id])
   ]);
   return {businesses:r.rows,platform_opted_in:p.rows[0]?.push_opted_in===true};
  });
  return Response.json(data,{headers:{"Cache-Control":"no-store"}});
 }catch(e){return responseError(e);}
}
export async function POST(request:Request){
 try{
  checkOrigin(request);
  const actor=await actorFromRequest(request);
  if(!actor)throw new ApiError("Necesitas iniciar sesión.",401);
  const text=await request.text();
  if(text.length>7000)throw new ApiError("Solicitud demasiado grande.",413);
  const input=JSON.parse(text) as {
   action?:string;endpoint?:string;keys?:{p256dh?:string;auth?:string};
   business_id?:string;opted_in?:boolean;
  };
  if(input.action==="subscribe"||input.action==="android"||input.action==="ios"){
   const endpoint=input.endpoint||"",p256dh=input.keys?.p256dh||"",auth=input.keys?.auth||"";
   if(input.action==="android"||input.action==="ios"){
    if(!(input.action==="ios"?iosToken(endpoint):androidToken(endpoint)))throw new ApiError("Dispositivo inválido.");
    if(!androidConfigured())throw new ApiError("Avisos no disponibles temporalmente.",503);
   }else if(endpoint.startsWith(androidPrefix)||endpoint.startsWith(iosPrefix))throw new ApiError("Usa el registro de la app.");
   if(!trustedPushEndpoint(endpoint)
    || !/^[A-Za-z0-9_-]{40,256}$/.test(p256dh)
    || !/^[A-Za-z0-9_-]{16,256}$/.test(auth))throw new ApiError("Suscripción push inválida.");
   await authPool.query("SELECT public.register_web_push_subscription($1::uuid,$2::text,$3::text,$4::text)",
    [actor.id,endpoint,p256dh,auth]);
  }else if(input.action==="unsubscribe"){
   if(!input.endpoint||!trustedPushEndpoint(input.endpoint))throw new ApiError("Suscripción inválida.");
   await authPool.query("SELECT public.unregister_web_push_subscription($1::uuid,$2::text)",
    [actor.id,input.endpoint]);
  }else if(input.action==="platform_consent"){
   if(typeof input.opted_in!=="boolean")throw new ApiError("Preferencia inválida.");
   await asActor(actor,async client=>{
    await client.query("SELECT public.platform_upsert_push_consent($1::boolean)",[input.opted_in]);
   });
  }else if(input.action==="consent"){
   if(!/^[a-f0-9-]{36}$/i.test(input.business_id||"")||typeof input.opted_in!=="boolean")
    throw new ApiError("Preferencia inválida.");
   await asActor(actor,async client=>{
    await client.query("SELECT public.customer_set_push_consent($1::uuid,$2::boolean)",
     [input.business_id,input.opted_in]);
   });
  }else throw new ApiError("Operación inválida.");
  return Response.json({ok:true},{headers:{"Cache-Control":"no-store"}});
 }catch(e){return responseError(e);}
}
