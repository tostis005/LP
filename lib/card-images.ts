import franchiseCardPhotos from "./franchise-card-photos.json";
/** Optimized width for card backgrounds, preserving existing external URLs. */
export function cardBackgroundUrl(url:string|null|undefined,width:720|1200=720):string|undefined{
 if(!url)return undefined;
 url=url.replace(/^https?:\/\/(?:169\.58\.121\.198(?::\d+)?|(?:www\.)?kreyvi(?:app)?\.com)(?=\/api\/assets\/)/,"https://kreyviapp.com");
 if(!url.includes("/api/assets/business-assets/"))return url;
 const target=new URL(url,"https://kreyviapp.com");target.searchParams.set("w",String(width));
 return url.startsWith("/")?target.pathname+target.search:target.href;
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


/** Card-specific variants preserve the same framing at every resolution.
 * Static photographs are prepared during the build; uploaded merchant photos
 * are transformed on demand. SVGs and external merchant URLs stay unchanged. */
export const CARD_ARTWORK_WIDTHS=[360,540,720,960] as const;
export type CardArtworkWidth=typeof CARD_ARTWORK_WIDTHS[number];
export function cardArtworkUrl(url:string|null|undefined,width:CardArtworkWidth):string|undefined{
 if(!url)return undefined;
 if(/^\/brand\/card-photos\/[a-z0-9-]+\.webp$/.test(url))return url.replace(/\.webp$/,"-w"+width+".webp");
 const normalized=cardBackgroundUrl(url,720);
 if(!normalized?.includes("/api/assets/business-assets/"))return url;
 const target=new URL(normalized,"https://kreyviapp.com");
 target.searchParams.set("w",String(width));target.searchParams.set("fit","card");
 return url.startsWith("/")?target.pathname+target.search:target.href;
}
export function cardArtworkSrcSet(url:string){
 const widths=url.includes("/api/assets/business-assets/")?[...CARD_ARTWORK_WIDTHS,1200,1440]:CARD_ARTWORK_WIDTHS;
 const variants=widths.map(w=>({w,url:cardArtworkUrl(url,w as CardArtworkWidth)!}));
 return new Set(variants.map(v=>v.url)).size>1?variants.map(v=>v.url+" "+v.w+"w").join(", "):undefined;
}

/** Known, genuine alternative photos only for the two curated chain card covers. */
export function cardArtworkAlternates(source:string):string[]{
 return Object.values(franchiseCardPhotos).find(photo=>photo.primary===source)?.alternates||[];
}
