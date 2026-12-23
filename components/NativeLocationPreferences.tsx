"use client";
import {useEffect,useState} from "react";
import {MapPin} from "lucide-react";
import {nativeApp,nearbyEnabled,setNearbyEnabled} from "@/lib/client/native-proximity";
export function NativeLocationPreferences({user}:{user:string}){
 const [native,setNative]=useState(false),[enabled,setEnabled]=useState(false),[busy,setBusy]=useState(false),[message,setMessage]=useState("");
 useEffect(()=>{setNative(nativeApp());setEnabled(nearbyEnabled(user));},[user]);
 if(!native)return null;
 function toggle(){
  if(enabled){setNearbyEnabled(user,false);setEnabled(false);setMessage("Ubicación automática desactivada.");return;}
  if(!navigator.geolocation){setMessage("Tu dispositivo no ofrece ubicación.");return;}
  setBusy(true);setMessage("");
  navigator.geolocation.getCurrentPosition(()=>{setNearbyEnabled(user,true);setEnabled(true);setBusy(false);setMessage("Ubicación automática activada.");},
  ()=>{setBusy(false);setMessage("No se pudo consultar la ubicación. Revisa los permisos de Kreyvi en tu teléfono.");},{enableHighAccuracy:false,timeout:12000});
 }
 return <section className="customer-notification-settings" aria-label="Ubicación"><div className="customer-settings-header"><MapPin size={25}/><div><h2>Negocios cercanos</h2><p>Al abrir Kreyvi, centra el mapa y sugiere tus tarjetas cercanas. Solo mientras utilizas la app. Tu posición no se guarda ni se envía al servidor.</p></div></div><button className="button button-outline" type="button" aria-pressed={enabled} disabled={busy} onClick={toggle}>{busy?"Consultando tu ubicación…":enabled?"Desactivar ubicación automática":"Activar ubicación automática"}</button>{message&&<p role="status">{message}</p>}</section>;
}
