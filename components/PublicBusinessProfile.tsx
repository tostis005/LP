"use client";
import {useEffect,useRef,useState} from "react";
import {ChevronDown,Link2,Star,MapPin,Instagram,Facebook,Music2,MessageCircle,Globe,CalendarDays,ShoppingBag,Wifi,ExternalLink,Copy,Eye,EyeOff} from "lucide-react";
import Link from "next/link";
import {VenueGallery,type VenuePhoto} from "@/components/VenueGallery";
import {ACCESS_LABELS,PROFILE_API,profileRequest,profilePost,safeProfileUrl,trackProfile,type PublicProfile,type LinkType} from "@/lib/business-profile";
import "./business-profile.css";
const icons={review:Star,maps:MapPin,instagram:Instagram,facebook:Facebook,tiktok:Music2,whatsapp:MessageCircle,web:Globe,booking:CalendarDays,orders:ShoppingBag,custom:Link2};
export function PublicBusinessProfile({slug,publishedGallery,sourceUrl,galleryUrl}:{slug:string;publishedGallery?:VenuePhoto[];sourceUrl?:string;galleryUrl?:string}){
 const [profile,setProfile]=useState<PublicProfile|null>(null),[wifi,setWifi]=useState<{ssid:string;password:string}|null>(null),[busy,setBusy]=useState(false),[error,setError]=useState(""),[show,setShow]=useState(false),[copied,setCopied]=useState(false);
 const tracked=useRef("");
 useEffect(()=>{if(publishedGallery!==undefined)return;let active=true;setProfile(null);setWifi(null);setError("");setShow(false);setCopied(false);setBusy(false);
  if(tracked.current!==slug){tracked.current=slug;trackProfile(slug,"view")}
  profileRequest<{profile:PublicProfile|null}>(PROFILE_API+"?slug="+encodeURIComponent(slug)).then(x=>{if(active)setProfile(x.profile)}).catch(()=>{});
  return()=>{active=false};
 },[slug,publishedGallery]);
 async function getWifi(){if(!profile?.wifi||busy)return;setBusy(true);setError("");setCopied(false);setShow(false);setWifi(null);try{
  let coordinates={};if(profile.wifi.access==="nearby"){if(!navigator.geolocation)throw Error("Tu dispositivo no permite comprobar la ubicación.");const p=await new Promise<GeolocationPosition>((resolve,reject)=>navigator.geolocation.getCurrentPosition(resolve,()=>reject(Error("Activa la ubicación precisa y vuelve a intentarlo.")),{enableHighAccuracy:true,timeout:12000,maximumAge:0}));coordinates={lat:p.coords.latitude,lng:p.coords.longitude,accuracy:p.coords.accuracy}}
  const result=await profilePost<{ssid:string;password:string}>({action:"wifi",slug,...coordinates});setWifi(result);
 }catch(e){setError((e as Error).message)}finally{setBusy(false)}}
 async function copy(){if(!wifi)return;try{await navigator.clipboard.writeText(wifi.password);setCopied(true);trackProfile(slug,"wifi_copy")}catch{setShow(true);setError("Copia la contraseña manualmente.")}}
 if(publishedGallery!==undefined)return <>{publishedGallery.length>0&&<VenueGallery key={slug} photos={publishedGallery}/>} {(sourceUrl||galleryUrl)&&<details className="customer-card-accordion customer-card-profile"><summary><span className="panel-icon"><Link2 size={21}/></span><span className="customer-card-accordion-title">Enlaces de interés</span><ChevronDown className="customer-card-accordion-chevron" size={19}/></summary><div className="customer-card-accordion-content profile-links">{galleryUrl&&<a className="profile-link" href={galleryUrl} target="_blank" rel="noopener noreferrer"><span className="profile-link-icon"><Globe size={18}/></span><span className="profile-link-label">Fotografías del establecimiento</span><ExternalLink size={16}/></a>}{sourceUrl&&sourceUrl!==galleryUrl&&<a className="profile-link" href={sourceUrl} target="_blank" rel="noopener noreferrer"><span className="profile-link-icon"><Globe size={18}/></span><span className="profile-link-label">Información del establecimiento</span><ExternalLink size={16}/></a>}</div></details>}</>;
 if(!profile)return null;
 const links=profile.links.filter(l=>l.visible&&safeProfileUrl(l.url));
 return <>
 {!!profile.gallery?.length&&<VenueGallery key={slug} photos={profile.gallery}/>}
 {links.length>0&&<details className="customer-card-accordion customer-card-profile"><summary><span className="panel-icon"><Link2 size={21}/></span><span className="customer-card-accordion-title">Enlaces de interés</span><ChevronDown className="customer-card-accordion-chevron" size={19}/></summary><div className="customer-card-accordion-content profile-links">{links.map(l=>{const Icon=icons[l.type as LinkType]||Link2;return <a key={l.id} className="profile-link" href={safeProfileUrl(l.url)!} target="_blank" rel="noopener noreferrer" onClick={()=>trackProfile(slug,"link:"+l.id)}><span className="profile-link-icon"><Icon size={18}/></span><span className="profile-link-label">{l.label}</span><ExternalLink size={16}/></a>})}</div></details>}
 {profile.wifi&&<details className="customer-card-accordion customer-card-profile" onToggle={e=>{if(e.currentTarget.open)trackProfile(slug,"wifi");else{setWifi(null);setShow(false);setCopied(false)}}}><summary><span className="panel-icon"><Wifi size={21}/></span><span className="customer-card-accordion-title">WiFi para clientes</span><ChevronDown className="customer-card-accordion-chevron" size={19}/></summary><div className="customer-card-accordion-content profile-wifi">
 <div className="profile-wifi-network"><small>Nombre de la red</small><strong>{profile.wifi.ssid}</strong></div><small>{ACCESS_LABELS[profile.wifi.access]}</small>
 {!wifi?<button type="button" className="button button-dark button-full" disabled={busy} onClick={()=>void getWifi()}>{busy?"Comprobando acceso…":"Obtener contraseña"}</button>:<><div className="profile-secret"><div><small>Contraseña de invitados</small><strong>{show?wifi.password:"••••••••"}</strong></div><button type="button" className="profile-icon-button" aria-label={show?"Ocultar contraseña":"Mostrar contraseña"} onClick={()=>setShow(!show)}>{show?<EyeOff size={17}/>:<Eye size={17}/>}</button></div><button type="button" className="button button-dark button-full" onClick={()=>void copy()}><Copy size={17}/>{copied?"Contraseña copiada":"Copiar contraseña"}</button><small>Abre los ajustes WiFi, selecciona la red y pega la contraseña.</small></>}
 {error&&<p role="alert" className="alert error">{error}</p>}
 {error&&!wifi&&(profile.wifi.access==="member"||profile.wifi.access==="recent")&&<Link className="text-link" href={"/acceder?next="+encodeURIComponent("/unirse/"+slug)}>Iniciar sesión</Link>}
 </div></details>}
 </>;
}
