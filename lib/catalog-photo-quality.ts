import generated from "./catalog-photo-quality.generated.json";
type Dimensions={width:number;height:number};
const quality=generated as {images:Record<string,string>;cards:Record<string,{sources:string[];url:string}>;dimensions:Record<string,Dimensions>};
export function qualityPhotoUrl(url:string):string{return quality.images[url]||url;}
export function qualityPhotoDimensions(url:string):Dimensions|undefined{return quality.dimensions[qualityPhotoUrl(url)];}
export function qualityCardPhoto(slug:string|undefined,source:string|undefined|null):string|undefined{
 if(!source)return undefined;
 const replacement=slug?quality.cards[slug]:undefined;
 return replacement?.sources.includes(source)?replacement.url:qualityPhotoUrl(source);
}
