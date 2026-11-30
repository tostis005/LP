"use client";
import {useEffect,useState} from "react";
import dynamic from "next/dynamic";
import {MapPin,ArrowUpRight} from "lucide-react";
import {BusinessMenu} from "@/components/BusinessMenu";
import {PublicBusinessHours} from "@/components/PublicBusinessHours";
import {db} from "@/lib/supabase";
import {programPromise} from "@/lib/program-presentation";
import type {Business,Location,Program} from "@/lib/types";
const DirectoryMapView=dynamic(()=>import("@/components/DirectoryMap"),{ssr:false,loading:()=> <div className="map-placeholder">Preparando el mapa...</div>});
/** Información comercial de la ficha pública, sin duplicar la tarjeta ni su QR. */
export function CustomerBusinessInfo({business,program,hasCard=true}:{business:Business;program?:Pick<Program,"type"|"reward_label"|"reward_cost"|"cashback_bps"|"points_per_euro">;hasCard?:boolean}){
 const [locations,setLocations]=useState<Location[]|null>(null),[locationError,setLocationError]=useState(false);
 useEffect(()=>{
  let live=true;setLocations(null);setLocationError(false);
  db().rpc("public_business_details",{p_slug:business.slug}).then(({data,error})=>{
   if(!live)return;
   if(error||!Array.isArray(data)||data[0]?.business_id!==business.id){setLocationError(true);return;}
   const rows=data[0].locations_json;
   setLocations(Array.isArray(rows)?rows.filter((l:Location)=>l.business_id===business.id):[]);
  }).catch(()=>{if(live)setLocationError(true);});
  return()=>{live=false};
 },[business.id,business.slug]);
 const pins=(locations||[]).filter(l=>typeof l.lat==="number"&&typeof l.lng==="number"&&Number.isFinite(l.lat)&&Number.isFinite(l.lng)&&Math.abs(l.lat)<=90&&Math.abs(l.lng)<=180);
 return <>
  <section className="join-side-card integrated-address-card customer-business-location" aria-label="Ubicaciones del negocio">
   <div className="integrated-address-heading"><div className="panel-icon"><MapPin size={21}/></div><h2>¿Dónde está?</h2></div>
  {pins.length>0&&<div className="join-mini-map" style={{isolation:"isolate",flexShrink:0}}><DirectoryMapView locations={pins.map(l=>({...l,businesses:{name:business.name,category:business.category,slug:business.slug,accent_color:business.accent_color,stamp_icon:business.stamp_icon,stamp_color:business.stamp_color},offerText:programPromise(program),hasCard}))} center={[pins[0].lat,pins[0].lng]}/></div>}
   {locationError?<p role="status">No hemos podido cargar las ubicaciones en este momento.</p>:locations===null?<p role="status">Cargando ubicaciones…</p>:locations.length===0?<p>Este negocio todavía no ha añadido una dirección pública.</p>:locations.map(l=><div className="join-address" key={l.id}>
    <strong>{l.name}</strong>{l.address&&<span>{l.address}</span>}{(l.city||l.country)&&<span>{[l.city,l.country].filter(Boolean).join(", ")}</span>}
    {pins.some(pin=>pin.id===l.id)&&<a target="_blank" rel="noopener noreferrer" href={"https://www.google.com/maps/search/?api=1&query="+encodeURIComponent(l.lat+","+l.lng)}>Cómo llegar <ArrowUpRight size={14}/></a>}
   </div>)}
   <PublicBusinessHours slug={business.slug}/>
  </section>
  <BusinessMenu slug={business.slug}/>
 </>;
}
