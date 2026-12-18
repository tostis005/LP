import {asActor} from "@/lib/server/db";
import {publicJoinPath} from "@/lib/public-url";
import {DEMO_STAND_CODE} from "@/lib/demo-stand";

export const runtime="nodejs";
export const dynamic="force-dynamic";
const headers={"Cache-Control":"no-store, max-age=0","CDN-Cache-Control":"no-store","X-Robots-Tag":"noindex, nofollow"};
const message=(text:string,status:number)=>new Response(text,{status,headers:{...headers,"Content-Type":"text/plain; charset=utf-8"}});

export async function GET(_request:Request,{params}:{params:Promise<{code:string}>}){
 const code=(await params).code.toUpperCase();
 if(code!==DEMO_STAND_CODE)return message("Código Kreyvi no encontrado.",404);
 try{
  const slug=await asActor(null,async c=>(await c.query<{slug:string|null}>(
   "SELECT public.resolve_physical_stand($1) AS slug",[code])).rows[0]?.slug);
  // Nunca utilizar una redirección permanente: el stand es reasignable.
  if(slug)return new Response(null,{status:302,headers:{...headers,Location:publicJoinPath(slug)}});
  return new Response(`<!doctype html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Kreyvi</title><body style="font:16px system-ui,sans-serif;color:#22201f;background:#f5efe6;margin:0;display:grid;min-height:100vh;place-items:center"><main style="background:white;border-radius:20px;padding:32px;max-width:430px;margin:24px"><h1 style="color:#5e1a2b;margin:0 0 16px">Kreyvi</h1><h2>Este stand aún no está activo</h2><p>Próximamente podrás acceder a la tarjeta de fidelización desde aquí.</p><a href="/" style="color:#5e1a2b">Conoce Kreyvi</a></main></body></html>`,{headers:{...headers,"Content-Type":"text/html; charset=utf-8"}});
 }catch(e){console.error("No se pudo resolver el stand físico",e instanceof Error?e.name:"error");return message("No se pudo abrir el stand. Inténtalo de nuevo en unos instantes.",503)}
}
