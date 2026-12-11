import generatedDishPhotos from "./catalog-dish-photos.json";
import catalogDishReferences from "./catalog-dish-references.json";
import type {DemoVenue} from "./demo-city-venues";
import {safeProfileUrl,type ProfileLink,type LinkType} from "./business-profile";

/** Public listing links; no inferred official domain or social handle. */
export function catalogInterestLinks(venue:DemoVenue):ProfileLink[]{
 const links:ProfileLink[]=[];const seen=new Set<string>();
 const add=(raw:string|undefined,type:LinkType,label:string)=>{
  if(!raw)return;const url=safeProfileUrl(raw);if(!url||seen.has(url))return;
  seen.add(url);links.push({id:"catalog-link-"+links.length,type,label,url,visible:true});
 };
 const classify=(raw:string|undefined,label:string)=>{
  if(!raw)return;const url=safeProfileUrl(raw);if(!url)return;
  const host=new URL(url).hostname.toLowerCase();
  if(/(^|\.)instagram\.com$/.test(host))add(url,"instagram","Instagram");
  else if(/(^|\.)(facebook\.com|fb\.com|fb\.me)$/.test(host))add(url,"facebook","Facebook");
  else if(/(^|\.)tiktok\.com$/.test(host))add(url,"tiktok","TikTok");
  else if(/(^|\.)(youtube\.com|youtu\.be)$/.test(host))add(url,"custom","YouTube");
  else if(/(^|\.)(x\.com|twitter\.com)$/.test(host))add(url,"custom","X");
  else if(/(^|\.)linktr\.ee$/.test(host))add(url,"custom","Redes y otros enlaces");
  else if(/(^|\.)linkedin\.com$/.test(host))add(url,"custom","LinkedIn");
  else if(host==="tienda.elpolloloco.com.mx")add(url,"web","Tienda oficial");
  else if(host.replace(/^www\./,"")==="elpolloloco.com.mx"&&new URL(url).pathname.replace(/\/$/,"")==="/sucursales")add(url,"web","Sucursales");
  else if(/(^|\.)(wa\.me|whatsapp\.com)$/.test(host))add(url,"whatsapp","WhatsApp");
  else if(/(^|\.)waze\.com$/.test(host))add(url,"maps","Cómo llegar");
  else if(host==="maps.app.goo.gl"||host==="maps.google.com"||(/(^|\.)google\.[a-z.]+$/.test(host)&&new URL(url).pathname.startsWith("/maps")))add(url,"maps","Google Maps");
  else if(/(^|\.)(ubereats\.com|ubereats\.app\.link)$/.test(host))add(url,"orders","Uber Eats");
  else if(/(^|\.)(rappi\.com\.mx|rappi\.com)$/.test(host))add(url,"orders","Rappi");
  else if(/(^|\.)(didi-food\.com|didiglobal\.com)$/.test(host))add(url,"orders","DiDi Food");
  else add(url,"web",label==="Página web"?label:label+" · "+host.replace(/^www\./,""));
 };
 for(const url of venue.links||[])classify(url,"Página web");
 classify(venue.source,"Información del negocio");
 classify(venue.menuUrl,"Carta publicada");
 classify(venue.galleryUrl,"Web y galería");
 return links;
}

/** A category pictogram is an illustration, never a photograph of a dish. */
export function catalogDishIllustration(name:string):string{
 const n=name.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
 const groups:[RegExp,string][]=[
 [/pizza|focaccia/,"🍕"],[/hamburgues|burger/,"🍔"],[/taco|quesadilla|tostada|burrito|burro|nacho|totopo|birria/,"🌮"],
 [/sushi|nigiri|maki|sashimi|roll|poke/,"🍣"],[/ramen|udon|sopa|caldo/,"🍜"],[/pasta|lasana|spaghetti|pappardelle|fettuccine|raviol|linguine|tagliatelle/,"🍝"],
 [/cafe|espresso|latte|cappuccino|capuccino|americano|macchiato|cortado|moka|mocha|flat white/,"☕"],[/te\b|matcha|infusion|chai/,"🍵"],
 [/jugo|zumo|limonada|smoothie|batido|frappe|refresco|soda|agua|bebida|coctel|mocktail/,"🥤"],
 [/helado|gelato|nieve|sorbete/,"🍨"],[/pastel|torta|tarta|cheesecake|pay|postre|brownie/,"🍰"],
 [/croissant|medialuna/,"🥐"],[/pan\b|baguette|bolleria|panaderia/,"🍞"],[/donut|dona\b/,"🍩"],[/galleta|cookie/,"🍪"],[/waffle|gofre/,"🧇"],[/pancake|hotcake|crepa|french toast/,"🥞"],
 [/ensalada|verdura|vegetal|hummus/,"🥗"],[/pollo|chicken|alita/,"🍗"],[/carne|parrilla|steak|filete|costilla|asado|arrachera|corte/,"🥩"],[/pescado|salmon|atun|ceviche|marisco|camaron|pulpo/,"🐟"],
 [/huevo|omelette|chilaquil|desayuno/,"🍳"],[/sandwich|sanduche|panini|torta de|bocadillo/,"🥪"],[/arroz|risotto/,"🍚"],[/gyoza|dim sum|dumpling/,"🥟"],[/arepa|empanada/,"🫓"],[/fruta|bowl/,"🍓"],[/cerveza/,"🍺"],[/vino/,"🍷"]];
 return groups.find(([pattern])=>pattern.test(n))?.[1]||"🍽️";
}

export function catalogDishPhoto(name:string):string|undefined{
 const key=name.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().trim().replace(/\s+/g," ");
 return (generatedDishPhotos as Record<string,string>)[key];
}

/** Clearly identified category references, never claims about the exact restaurant presentation. */
export function catalogDishReference(name:string,category:string):{url:string;label:string}{
 const norm=(value:string)=>value.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().trim().replace(/\s+/g," ");
 return (catalogDishReferences as Record<string,{url:string;label:string}>)[norm(category)+"|"+norm(name)]||{url:"/catalog/reference/menu-neutral.svg",label:"Sin foto específica"};
}
