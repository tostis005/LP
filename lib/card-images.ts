/** Optimized width for card backgrounds, preserving existing external URLs. */
export function cardBackgroundUrl(url:string|null|undefined,width:720|1200=720):string|undefined{
 if(!url)return undefined;
 url=url.replace(/^https?:\/\/(?:169\.58\.121\.198(?::\d+)?|(?:www\.)?kreyvi(?:app)?\.com)(?=\/api\/assets\/)/,"https://kreyviapp.com");
 if(!url.includes("/api/assets/business-assets/"))return url;
 return url+(url.includes("?")?"&":"?")+"w="+width;
}

/** Internal showcase cards only. Saved designs remain available as fallbacks. */
const internalPhotoSlugs=new Set(["brunch-club","barba-norte","studio-verde","taco-lumbre","pan-mar","dulce-frontera","punto-fit","lavanda-spa","marea-pets"]);
export function showcaseCardPhoto(slug:string|undefined,background:string|null|undefined):string|undefined{
 // Noma's existing demo design was explicitly requested to be refreshed.
 // Leave any subsequently uploaded background or newly selected gallery design intact.
 if(slug==="interno-cafe-noma"){
  if(!background||background==="/brand/cafe-noma-beans.svg"||background==="/brand/card-designs/coffee.svg")return "/brand/card-photos/cafe-noma-latte.webp";
  const upload=background.match(/\/api\/assets\/business-assets\/[^/]+\/cardbg-(\d+)-[^/?]+/);
  if(upload){const stamp=Number(upload[1]);if((stamp<1e12?stamp*1000:stamp)<=Date.UTC(2026,11,5,12,24))return "/brand/card-photos/cafe-noma-latte.webp";}
  return undefined;
 }
 if(!slug?.startsWith("interno-")||!background)return undefined;
 const key=slug.slice("interno-".length);
 if(!internalPhotoSlugs.has(key))return undefined;
 if(background!=="/brand/card-designs/showcase-"+key+".svg"&&background!=="/brand/card-designs/gallery-vivid-"+key+".svg")return undefined;
 return "/brand/card-photos/"+key+".webp";
}
