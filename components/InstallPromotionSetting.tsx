"use client";
import {useEffect,useState} from "react";
import {Gift} from "lucide-react";
import {KreyviSwitch} from "@/components/KreyviSwitch";
type Info={enabled:boolean;supported:boolean;granted:number};
export function InstallPromotionSetting({business}:{business:string}){
 const [info,setInfo]=useState<Info|null>(null),[busy,setBusy]=useState(false),[message,setMessage]=useState("");
 async function call(action:"get"|"set",enabled?:boolean){setBusy(true);setMessage("");try{
  const r=await fetch("/api/local/install-promotion",{method:"POST",credentials:"same-origin",headers:{"Content-Type":"application/json"},body:JSON.stringify({action,business,enabled})});
  const v=await r.json();if(!r.ok)throw Error(v.error||"No se pudo guardar");setInfo(v);if(action==="set")setMessage("Promoción actualizada.");
 }catch(e){setMessage((e as Error).message)}finally{setBusy(false)}}
 useEffect(()=>{void call("get")},[business]);
 return <section id="promocion-instalacion" className="panel-card install-promotion-panel"><div className="install-promotion-heading"><div className="panel-icon"><Gift size={22}/></div><h2>Promoción por instalar Kreyvi</h2></div><p className="muted">Regala un sello adicional a clientes nuevos registrados desde el QR de este negocio que abran Kreyvi como aplicación instalada. Un sello por cuenta, tras verificar el correo.</p>{!info&&busy&&<p role="status">Cargando promoción…</p>}{info&&<><label className="install-promotion-toggle"><div><strong>Activar sello adicional</strong><small>Un sello extra por instalar la aplicación.</small></div><KreyviSwitch checked={info.enabled} disabled={busy||(!info.supported&&!info.enabled)} onChange={e=>void call("set",e.target.checked)}/></label><small>{info.supported?info.granted+" sellos de instalación concedidos.":"Disponible solo para tarjetas de sellos."}</small></>}{message&&<p role="status">{message}</p>}</section>
}
