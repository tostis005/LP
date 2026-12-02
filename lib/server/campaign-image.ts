import {ApiError} from "@/lib/server/db";
export function imagePath(raw:string|null|undefined,origin:string,business:string){
 if(!raw)return null;
 let url:URL;
 try{url=new URL(raw,origin)}catch{throw new ApiError("La imagen no es válida.");}
 if(url.origin!==origin||url.search||url.hash||
  !new RegExp("^/api/assets/business-assets/"+business+"/[a-z0-9][a-z0-9._-]{0,140}\\.(?:png|jpe?g|webp)$","i").test(url.pathname))
  throw new ApiError("Selecciona una imagen subida a este negocio.");
 return url.pathname;
}

/** Inline images follow the same business-bound path policy as cover images. */
export function validateInlineCampaignImages(message:string,origin:string,business:string){
 for(const match of message.matchAll(/!\[[^\]\n]*\]\(([^)\s]+)\)/g)){
  const raw=match[1];
  if(!raw.startsWith("/api/assets/business-assets/")||raw.includes("..")||imagePath(raw,origin,business)!==raw)
   throw new ApiError("Las imágenes del mensaje deben estar subidas a este negocio.");
 }
}
