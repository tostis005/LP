"use client";
import {useEffect,useMemo,useState} from "react";
import {MapPin,X} from "lucide-react";
import {db} from "@/lib/supabase";
import {nearbyEnabled,nearbyDistance,dismissedNearby,dismissNearby} from "@/lib/client/native-proximity";
import type {Business,Membership,Location} from "@/lib/types";
type Card=Membership&{businesses:Business};
export function NearbyOwnedReminder({user,cards}:{user:string;cards:Card[]}){
 const businessIds=useMemo(()=>Array.from(new Set(cards.filter(c=>!c.customer_hidden&&c.businesses.active).map(c=>c.business_id))).sort().join(","),[cards]);
 const [locations,setLocations]=useState<Location[]>([]),[coords,setCoords]=useState<GeolocationCoordinates|null>(null),[dismissed,setDismissed]=useState<string[]>([]);
 useEffect(()=>{
  let live=true;setLocations([]);setCoords(null);
  if(!nearbyEnabled(user)||!businessIds||!navigator.geolocation)return;
  void db().from("business_locations").select("id,business_id,name,address,city,country,lat,lng,coordinate_precision,visible").eq("visible",true).in("business_id",businessIds.split(",")).limit(500).then(res=>{if(live&&!res.error)setLocations((res.data||[]) as Location[]);});
  let watch:number|null=null;
  const stop=()=>{if(watch!==null){navigator.geolocation.clearWatch(watch);watch=null;}};
  const sync=()=>{stop();setCoords(null);if(!live||document.visibilityState!=="visible"||!nearbyEnabled(user))return;
   watch=navigator.geolocation.watchPosition(p=>{if(live&&document.visibilityState==="visible")setCoords(p.coords);},()=>{if(live)setCoords(null);},{enableHighAccuracy:false,maximumAge:15000,timeout:15000});
  };
  sync();document.addEventListener("visibilitychange",sync);
  return()=>{live=false;stop();document.removeEventListener("visibilitychange",sync);};
 },[user,businessIds]);
 if(!coords||!nearbyEnabled(user))return null;
 const nearest=locations.filter(l=>l.coordinate_precision!=="address"&&!dismissed.includes(l.business_id)&&!dismissedNearby(user,l.business_id))
  .map(l=>({l,d:nearbyDistance(coords,l.lat,l.lng)})).filter(x=>Number.isFinite(x.d)).sort((a,b)=>a.d-b.d)[0];
 const card=nearest&&cards.find(c=>c.business_id===nearest.l.business_id&&!c.customer_hidden&&c.businesses.active);
 if(!card)return null;
 const close=()=>{dismissNearby(user,card.business_id);setDismissed(old=>[...old,card.business_id]);};
 return <div className="customer-display-notice" role="status"><MapPin size={16}/> Cerca de <strong>{card.businesses.name}</strong> · <a href={"/app?card="+encodeURIComponent(card.id)} onClick={close}>Ver tarjeta</a> <button type="button" className="inline-action" aria-label="Descartar aviso de proximidad" onClick={close}><X size={15}/></button></div>;
}
