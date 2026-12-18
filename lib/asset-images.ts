/** Small cached WebP variants for already uploaded logos and custom stamps. */
function imageVariant(url:string|null|undefined,width:96|192|256|512):string|undefined{
 if(!url)return undefined;
 url=url.replace(/^https?:\/\/(?:169\.58\.121\.198(?::\d+)?|(?:www\.)?kreyvi(?:app)?\.com)(?=\/api\/assets\/)/,"https://kreyviapp.com");
 if(!url.includes("/api/assets/business-assets/"))return url;
 return url+(url.includes("?")?"&":"?")+"w="+width;
}
export const logoImageUrl=imageVariant;
export const stampImageUrl=imageVariant;

/** The Arturo's menu publishes these exact originals via its official delivery image service.
 * Use the same photograph from that service if an original CDN request fails. */
export function arturosOfficialPhotoFallback(source:string|null|undefined):string|undefined{
 if(!source)return undefined;
 const prefix="https://nyc3.digitaloceanspaces.com/armi-ecommerce/armi/dev/products/facf63d3-f40b-47cb-9aa2-1851cead3ae4/";
 if(!source.startsWith(prefix))return undefined;
 return "https://delivery.arturos.com.ve/_next/image?url="+encodeURIComponent(source)+"&w=1920&q=85";
}
export function retryArturosOfficialPhoto(img:HTMLImageElement,source:string|null|undefined):boolean{
 const fallback=arturosOfficialPhotoFallback(source);
 if(!fallback||!source||img.src!==new URL(source).href)return false;
 img.src=fallback;
 return true;
}
