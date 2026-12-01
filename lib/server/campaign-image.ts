import {campaignImagePaths,CAMPAIGN_IMAGE_PATH} from "@/lib/marketing-rich";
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

export function validateCampaignImages(body:string,origin:string,business:string){
 const paths=campaignImagePaths(body);
 if(paths.length>8)throw new ApiError("Puedes incluir hasta 8 imágenes en el mensaje.");
 for(const path of paths){
  if(!CAMPAIGN_IMAGE_PATH.test(path))throw new ApiError("Imagen del mensaje no válida.");
  imagePath(path,origin,business);
 }
}
