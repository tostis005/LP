import {readFile} from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import {ApiError,responseError} from "@/lib/server/db";
export const runtime="nodejs";
export async function GET(request:Request,{params}:{params:Promise<{path:string[]}>}) {
 try {
  const {path:parts}=await params;
  if(!Array.isArray(parts)||parts.length!==3||parts[0]!=="business-assets"||
    !/^[a-f0-9-]{36}$/i.test(parts[1])||
    !/^[a-z0-9][a-z0-9._-]{0,140}$/i.test(parts[2])||parts[2].includes(".."))throw new ApiError("Archivo no encontrado.",404);
  const ext=path.extname(parts[2]).toLowerCase();
  const mime:Record<string,string>={".jpg":"image/jpeg",".jpeg":"image/jpeg",".png":"image/png",".webp":"image/webp"};
  if(!mime[ext])throw new ApiError("Archivo no encontrado.",404);
  const full=path.join(process.cwd(),"uploads",...parts);
  let data:Buffer;
  try{data=await readFile(full)}catch{
   // Public, bundled demo photographs. Real merchant uploads always take priority.
   // Only the 22 reserved filenames can resolve here; all other missing files remain 404.
   const demo=parts[2].match(/^menu-f97ca001-5de0-4b8a-8ca1-0000000000(0[1-9]|1[0-9]|2[0-2])\.webp$/);
   if(!demo)throw new ApiError("Archivo no encontrado.",404);
   try{data=await readFile(path.join(process.cwd(),"public","brand","noma-menu",demo[1]+".webp"))}
   catch{throw new ApiError("Archivo no encontrado.",404)}
  }
  const query=new URL(request.url).searchParams;
  const width=Number(query.get("w")||0),card=query.get("fit")==="card"&&[360,540,720,960].includes(width);
  // Variantes de ancho predefinidas para tarjeta, ofertas, logotipo y sellos.
  // Los iconos nunca se recortan y las fotos mantienen su tratamiento actual.
  let contentType=mime[ext];
  if(card||[96,192,256,512,480,720,960,1200].includes(width)){
   try{
    data=await sharp(data,{limitInputPixels:36_000_000})
     .rotate().resize(width,
      card?Math.round(width/1.586):[96,192,256,512].includes(width)?width:width===480||width===960?Math.round(width*.75):Math.round(width/1.586),
      {fit:card?"cover":[96,192,256,512,480,960].includes(width)?"inside":"cover",
       position:"attention",withoutEnlargement:true})
     .webp({quality:card&&width<=540?72:76,effort:3}).toBuffer();
    contentType="image/webp";
   }catch{throw new ApiError("Imagen no disponible.",404)}
  }
  return new Response(new Uint8Array(data),{headers:{
   "Content-Type":contentType,"Cache-Control":"public, max-age=86400, stale-while-revalidate=604800",
   "X-Content-Type-Options":"nosniff"
  }});
 }catch(e){return responseError(e)}
}