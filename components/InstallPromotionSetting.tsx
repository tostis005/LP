"use client";
import {useEffect,useState} from "react";
type Info={enabled:boolean;supported:boolean;granted:number};
export function InstallPromotionSetting({business}:{business:string}){
 const [info,setInfo]=useState<Info|null>(null),[busy,setBusy]=useState(false),[message,setMessage]=useState("");
 async function call(action:"get"|"set",enabled?:boolean){setBusy(true);setMessage("");try{
  const r=await fetch("/api/local/install-promotion",{method:"POST",credentials:"same-origin",headers:{"Content-Type":"application/json"},body:JSON.stringify({action,business,enabled})});
  const v=await r.json();if(!r.ok)throw Error(v.error||"No se pudo guardar");setInfo(v);if(action==="set")setMessage("Promoción actualizada.");
 }catch(e){setMessage((e as Error).message)}finally{setBusy(false)}}
 useEffect(()=>{void call("get")},[business]);
 return <section className="panel-card form-stack"><h2>Promoción por instalar Kreyvi</h2><p className="muted">Regala un sello adicional a clientes nuevos registrados desde el QR de este negocio que abran Kreyvi como aplicación instalada. Un sello por cuenta, tras verificar el correo.</p>{info&&<><label><input type="checkbox" checked={info.enabled} disabled={busy||(!info.supported&&!info.enabled)} onChange={e=>void call("set",e.target.checked)}/> Activar promoción</label><small>{info.supported?info.granted+" sellos de instalación concedidos.":"Disponible solo para tarjetas de sellos."}</small></>}{message&&<p role="status">{message}</p>}</section>
}
