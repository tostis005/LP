export const LINK_TYPES=[["review","Reseñas de Google"],["maps","Google Maps"],["instagram","Instagram"],["facebook","Facebook"],["tiktok","TikTok"],["whatsapp","WhatsApp"],["web","Página web"],["booking","Reservas"],["orders","Pedidos online"],["custom","Enlace personalizado"]] as const;
export type LinkType=typeof LINK_TYPES[number][0];
export type Access="public"|"nearby"|"member"|"recent";
export type ProfileLink={id:string;type:LinkType;label:string;url:string;visible:boolean};
export type Wifi={enabled:boolean;ssid:string;password:string;access:Access};
export type VenuePhoto={url:string;alt:string};
export type ProfileDocument={links:ProfileLink[];wifi:Wifi;gallery?:VenuePhoto[]};
export type PublicProfile={links:ProfileLink[];gallery?:VenuePhoto[];wifi:{ssid:string;access:Access}|null};
export type ProfileStats={totals:{event:string;label:string;hits:number}[];daily:{day:string;views:number;clicks:number}[]};
export const emptyProfile=():ProfileDocument=>({links:[],wifi:{enabled:false,ssid:"",password:"",access:"member"}});
export const ACCESS_LABELS:Record<Access,string>={public:"Cualquier visitante",nearby:"A menos de 50 m del local",member:"Clientes con tarjeta de fidelización",recent:"Clientes con un sello o compra en las últimas 4 horas"};
export function safeProfileUrl(raw:string){try{const u=new URL(raw.trim());return (u.protocol==="https:"||u.protocol==="http:")&&!u.username&&!u.password&&u.hostname?u.href:null}catch{return null}}
export const PROFILE_API="/api/local/business-profile";
export async function profileRequest<T>(url:string,init?:RequestInit):Promise<T>{const r=await fetch(url,{cache:"no-store",credentials:"same-origin",...init});const v=await r.json();if(!r.ok)throw Error(v.error||"No se pudo completar la operación.");return v as T}
export function profilePost<T>(body:object){return profileRequest<T>(PROFILE_API,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body)})}
export function trackProfile(slug:string,event:string){void fetch(PROFILE_API,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({action:"event",slug,event}),keepalive:true,cache:"no-store",credentials:"same-origin"}).catch(()=>{})}
