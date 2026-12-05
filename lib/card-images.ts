/** Optimized width for card backgrounds, preserving existing external URLs. */
export function cardBackgroundUrl(url:string|null|undefined,width:720|1200=720):string|undefined{
 if(!url)return undefined;
 url=url.replace(/^https?:\/\/(?:169\.58\.121\.198(?::\d+)?|(?:www\.)?kreyvi(?:app)?\.com)(?=\/api\/assets\/)/,"https://kreyviapp.com");
 if(!url.includes("/api/assets/business-assets/"))return url;
 return url+(url.includes("?")?"&":"?")+"w="+width;
}

/** Only the nine seeded internal businesses, still using original stock artwork.
 * No saved user choices are overwritten. The previous SVG stays as a fallback. */
const internalPhotoSlugs=new Set(["brunch-club","barba-norte","studio-verde","taco-lumbre","pan-mar","dulce-frontera","punto-fit","lavanda-spa","marea-pets"]);
export function showcaseCardPhoto(slug:string|undefined,background:string|null|undefined):string|undefined{
 if(!slug?.startsWith("interno-")||!background)return undefined;
 const key=slug.slice("interno-".length);
 if(!internalPhotoSlugs.has(key))return undefined;
 if(background!=="/brand/card-designs/showcase-"+key+".svg"&&background!=="/brand/card-designs/gallery-vivid-"+key+".svg")return undefined;
 return "/brand/card-photos/"+key+".webp";
}
