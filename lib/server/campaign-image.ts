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
