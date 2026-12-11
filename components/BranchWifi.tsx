"use client";
import {useEffect,useState} from "react";
import {Wifi,ChevronDown,Copy,Eye,EyeOff} from "lucide-react";
import {db} from "@/lib/supabase";
import "./business-profile.css";
type Store={location_id:string;name:string;city:string;ssid:string};
type Config={enabled:boolean;ssid:string;password:string};
const empty:Config={enabled:false,ssid:"",password:""};
export function BranchWifi({slug,preferredLocation}:{slug:string;preferredLocation?:string}){
 const [rows,setRows]=useState<Store[]>([]),[id,setId]=useState(""),[secret,setSecret]=useState<{ssid:string;password:string}|null>(null),[show,setShow]=useState(false),[copied,setCopied]=useState(false),[error,setError]=useState(""),[busy,setBusy]=useState(false);
 useEffect(()=>{let live=true;void db().rpc("public_location_wifi",{p_slug:slug}).then(r=>{if(!live||r.error)return;const next=(r.data||[]) as Store[];const wanted=preferredLocation||new URLSearchParams(window.location.search).get("location");setRows(next);setId(next.find(l=>l.location_id===wanted)?.location_id||next[0]?.location_id||"");setSecret(null);setShow(false);setCopied(false);});return()=>{live=false};},[slug,preferredLocation]);
 const chosen=rows.find(l=>l.location_id===id);
 if(!chosen)return null;
 async function reveal(){setBusy(true);setError("");try{const r=await db().rpc("public_location_wifi_password",{p_slug:slug,p_location:id});if(r.error||!r.data)throw Error(r.error?.message||"Red no disponible.");setSecret(r.data as {ssid:string;password:string});}catch(e){setError((e as Error).message)}finally{setBusy(false)}}
 async function copy(){if(!secret)return;try{await navigator.clipboard.writeText(secret.password);setCopied(true)}catch{setShow(true)}}
 return <details className="customer-card-accordion customer-card-profile" onToggle={e=>{if(!e.currentTarget.open){setSecret(null);setShow(false);setCopied(false)}}}><summary><span className="panel-icon"><Wifi size={21}/></span><span className="customer-card-accordion-title">WiFi para clientes</span><ChevronDown className="customer-card-accordion-chevron" size={19}/></summary><div className="customer-card-accordion-content profile-wifi">
 {rows.length>1&&<label>Establecimiento<select value={id} disabled={busy} onChange={e=>{setId(e.target.value);setSecret(null);setShow(false);setCopied(false);setError("")}}>{rows.map(l=><option key={l.location_id} value={l.location_id}>{l.name} · {l.city}</option>)}</select></label>}
 <div className="profile-wifi-network"><small>Nombre de la red</small><strong>{chosen.ssid}</strong></div>
 {!secret?<button className="button button-dark button-full" type="button" disabled={busy} onClick={()=>void reveal()}>{busy?"Cargando…":"Obtener contraseña"}</button>:<><div className="profile-secret"><div><small>Contraseña de invitados</small><strong>{show?secret.password:"••••••••"}</strong></div><button className="profile-icon-button" type="button" onClick={()=>setShow(v=>!v)} aria-label={show?"Ocultar contraseña":"Mostrar contraseña"}>{show?<EyeOff size={17}/>:<Eye size={17}/>}</button></div><button className="button button-dark button-full" type="button" onClick={()=>void copy()}><Copy size={17}/>{copied?"Contraseña copiada":"Copiar contraseña"}</button><small>Selecciona esta red en los ajustes WiFi de tu dispositivo.</small></>}
 {error&&<p role="alert" className="alert error">{error}</p>}</div></details>;
}
export function BranchWifiEditor({location}:{location:string}){
 const [config,setConfig]=useState<Config>(empty),[loaded,setLoaded]=useState(false),[busy,setBusy]=useState(false),[status,setStatus]=useState(""),[show,setShow]=useState(false);
 useEffect(()=>{let live=true;setLoaded(false);setStatus("");setShow(false);void db().rpc("location_wifi_manage",{p_location:location,p_settings:null}).then(r=>{if(live){if(r.error)setStatus(r.error.message);else{setConfig((r.data as Config)||empty);setLoaded(true)}}});return()=>{live=false};},[location]);
 async function save(){if(!config.ssid.trim()||config.password.length<8){setStatus("Indica una red de invitados y una contraseña de 8 a 64 caracteres.");return;}setBusy(true);setStatus("");try{const r=await db().rpc("location_wifi_manage",{p_location:location,p_settings:JSON.stringify(config)});if(r.error)throw Error(r.error.message);setStatus("WiFi guardado.");}catch(e){setStatus((e as Error).message)}finally{setBusy(false)}}
 return <div className="branch-wifi-editor"><h3><Wifi size={18}/> WiFi del establecimiento</h3>{loaded&&<><label className="check-control"><input type="checkbox" checked={config.enabled} onChange={e=>setConfig(c=>({...c,enabled:e.target.checked}))}/> Mostrar red de invitados</label><label>Nombre de red<input maxLength={32} value={config.ssid} onChange={e=>setConfig(c=>({...c,ssid:e.target.value}))}/></label><label>Contraseña<div className="profile-password-wrap"><input type={show?"text":"password"} autoComplete="new-password" maxLength={64} value={config.password} onChange={e=>setConfig(c=>({...c,password:e.target.value}))}/><button type="button" className="profile-icon-button" aria-label="Mostrar u ocultar contraseña" onClick={()=>setShow(v=>!v)}>{show?<EyeOff size={18}/>:<Eye size={18}/>}</button></div></label><button type="button" className="button button-outline" disabled={busy} onClick={()=>void save()}>{busy?"Guardando…":"Guardar WiFi"}</button></>}{status&&<p role="status">{status}</p>}</div>;
}
