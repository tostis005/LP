import franchiseCardPhotos from "./franchise-card-photos.json";
import {demoVenues,type DemoVenue} from "@/lib/demo-city-venues";
import {polloLocoId,polloLocoLogo,polloLocoVenue,polloLocoBranches,polloLocoArtwork} from "@/lib/pollo-loco-franchise";
import {categoryStampKind} from "@/lib/business-categories";
import {catalogCardDesign} from "@/lib/catalog-card-design";
import type {Business,Location,Membership,Program} from "@/lib/types";
// Exact historical fixture slugs; do not hide unrelated merchants.
const legacyFixtureSlugs=new Set(["interno-cafe-noma","interno-brunch-club","interno-barba-norte","interno-studio-verde","interno-taco-lumbre","interno-pan-mar","interno-dulce-frontera","interno-punto-fit","interno-lavanda-spa","interno-marea-pets"]);
export const isLegacyFixture=(slug?:string|null)=>!!slug&&legacyFixtureSlugs.has(slug);
const key=(v:DemoVenue)=>"showcase-"+v.city.toLowerCase()+"-"+v.name.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/-$/,"");
export const showcaseById=new Map<string,DemoVenue>(demoVenues.map(v=>[key(v),v]));
showcaseById.set(polloLocoId,polloLocoVenue);
export const showcaseLocationById=new Map<string,DemoVenue>(polloLocoBranches.map(b=>[polloLocoId+"-"+b.code.toLowerCase(),{...polloLocoVenue,zone:b.municipality,address:b.address,hours:b.hours,lat:b.lat,lng:b.lng,...("coordinateSource" in b?{coordinateSource:b.coordinateSource}:{})}]));
// Original Kreyvi artwork, not photographs or official merchant logos.
// Keep the preview programme consistent across card, directory and wallet.
const previewType=(index:number):Program["type"]=>index%5<3?"stamps":index%5===3?"points":"cashback";
function business(v:DemoVenue,index:number):Business{
 const design=catalogCardDesign(v);
 return {id:key(v),slug:key(v),name:v.name,category:design.category,accent_color:design.color,logo_url:null,description:null,card_background:design.artwork,card_photo_url:v.photos?.[0]?.url,card_preview_type:previewType(index),card_text:design.message,card_text_color:"#ffffff",card_title_font:design.font,stamp_icon:categoryStampKind(design.category),stamp_color:"#ffffff",currency:v.city==="Tijuana"?"MXN":"USD",public_listing:true,active:true};
}
export const showcaseEntries: (Location&{businesses:Business})[]=demoVenues.map((v,index)=>({id:key(v),business_id:key(v),name:v.name,address:v.address||v.zone,city:v.city,country:v.country,lat:v.lat??Number.NaN,lng:v.lng??Number.NaN,businesses:business(v,index)}));
const polloLocoBusiness:Business={id:polloLocoId,slug:polloLocoId,name:"El Pollo Loco",category:"Restaurante",accent_color:"#c71f23",logo_url:polloLocoLogo,description:"Desde 1975, compartimos el sabor que nació en Guasave, Sinaloa. Nuestro pollo asado se prepara con un marinado de tradición familiar, una combinación de hierbas, especias, frutas y condimentos que le da su toque especial. Disfruta nuestros combos, complementos y salsas con quienes más quieres. ¡Siempre hay un buen motivo para volver!",card_background:polloLocoArtwork,card_photo_url:franchiseCardPhotos["showcase-el-pollo-loco"].primary,card_preview_type:"stamps",card_text:"EL SABOR DE VOLVER",card_text_color:"#ffffff",card_title_font:"display",stamp_icon:categoryStampKind("Restaurante"),stamp_image_url:polloLocoLogo,stamp_color:"#ffffff",currency:"MXN",public_listing:true,active:true};
showcaseEntries.push(...polloLocoBranches.map(b=>({id:polloLocoId+"-"+b.code.toLowerCase(),business_id:polloLocoId,name:"El Pollo Loco · "+b.name,address:b.address,city:b.municipality,country:"México",lat:b.lat??Number.NaN,lng:b.lng??Number.NaN,businesses:polloLocoBusiness})));
// Card configurations are available to everyone. Merchant authorization is required for monetary rewards and redemption.
export const showcasePrograms:Program[]=demoVenues.map((v,index)=>{
 const type=previewType(index);
 const treats:Record<string,string[]>={"café":["Espresso de cortesía","Un cappuccino","Café de cortesía","Bebida de café"],"postres":["Una bola de helado","Postre de cortesía","Una degustación dulce"],"panadería":["Una pieza de bollería","Pan artesanal","Una medialuna"],"tacos":["Un taco de cortesía","Orden de tacos","Taco de tu elección"],"brunch":["Café de cortesía","Un desayuno","Bebida de cortesía"],"italiana":["Entrada de cortesía","Postre italiano","Pizza individual"],"asiática":["Entrada de cortesía","Una porción de gyozas","Postre de la casa"],"mariscos":["Entrada de cortesía","Bebida de cortesía"],"venezolana":["Una arepa","Postre de la casa","Bebida de cortesía"],"hamburguesas":["Papas fritas","Hamburguesa de cortesía"],"parrilla":["Entrada de cortesía","Postre de la casa"],"bar":["Bebida sin alcohol","Entrada de cortesía"],"restaurante":["Postre de la casa","Entrada de cortesía","Bebida de cortesía"]};
 const options=treats[v.kind]||treats.restaurante;
 const treat=options[index%options.length];
 const percent=[3,5,8,10][Math.floor(index/5)%4];
 return {id:key(v)+"-program",business_id:key(v),type,reward_label:type==="cashback"?percent+" % de saldo a favor":treat,reward_cost:type==="stamps"?[5,6,8,10][index%4]:type==="points"?[200,300,500][Math.floor(index/5)%3]:1000,cashback_bps:type==="cashback"?percent*100:0,points_per_euro:type==="points"?1:0,max_stamps_per_action:1,max_ticket_cents:0,min_seconds_between_awards:0,max_daily_awards_per_employee:0,require_ticket_reference:false};
});
showcasePrograms.push({id:polloLocoId+"-program",business_id:polloLocoId,type:"stamps",reward_label:"Medio Pollo Loco",reward_cost:8,cashback_bps:0,points_per_euro:0,max_stamps_per_action:1,max_ticket_cents:0,min_seconds_between_awards:0,max_daily_awards_per_employee:0,require_ticket_reference:false});
export const proposedProgramByBusiness=new Map(showcasePrograms.map(p=>[p.business_id,p]));
export function proposedCardBusiness(business:Business):Business{
 if(business.id===polloLocoId)return {...business,card_background:polloLocoArtwork};
 const venue=showcaseById.get(business.id);
 return venue?{...business,card_background:catalogCardDesign(venue).artwork}:business;
}
const favoriteKey=(user:string)=>"kreyvi-catalog-favorites-v1:"+user;
function cachedFavorites(user:string):string[]{try{const data:unknown=JSON.parse(localStorage.getItem(favoriteKey(user))||"[]");return Array.isArray(data)?data.filter((x):x is string=>typeof x==="string"):[];}catch{return [];}}
const storageKey=(user:string)=>"kreyvi-showcase-wallet-v1:"+user;
export function getShowcaseCards(user:string): (Membership&{businesses:Business})[]{
 if(typeof window==="undefined")return [];
 try{const ids:unknown=JSON.parse(localStorage.getItem(storageKey(user))||"[]");if(!Array.isArray(ids))return [];return [...new Set(ids)].flatMap(id=>{const e=showcaseEntries.find(x=>x.business_id===id);return e?[{id:e.business_id,business_id:e.business_id,customer_id:user,card_token:"",balance:0,total_earned:0,created_at:"2026-12-10T00:00:00Z",businesses:e.businesses,customer_favorite:cachedFavorites(user).includes(e.business_id)}]:[]});}catch{return [];}
}
export function replaceShowcaseCards(user:string,ids:string[],favorites:string[]=cachedFavorites(user)): (Membership&{businesses:Business})[]{
 const valid=[...new Set(ids)].filter(id=>showcaseById.has(id));
 try{localStorage.setItem(storageKey(user),JSON.stringify(valid));localStorage.setItem(favoriteKey(user),JSON.stringify(favorites));}catch{}
 // Return from canonical records even when browser storage is disabled.
 return valid.flatMap(id=>{const e=showcaseEntries.find(x=>x.business_id===id);return e?[{id:e.business_id,business_id:e.business_id,customer_id:user,card_token:"",balance:0,total_earned:0,created_at:"2026-12-10T00:00:00Z",businesses:e.businesses,customer_favorite:favorites.includes(e.business_id)}]:[]});
}
export function changeShowcaseCard(user:string,id:string,add:boolean){
 if(!showcaseById.has(id))return;
 const ids=new Set(getShowcaseCards(user).map(c=>c.id));if(add)ids.add(id);else ids.delete(id);
 replaceShowcaseCards(user,[...ids]);window.dispatchEvent(new Event("kreyvi:showcase-wallet"));
}
