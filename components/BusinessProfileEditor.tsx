"use client";
import {useEffect,useState} from "react";
import {Link2,Wifi,Plus,Trash2,ArrowUp,ArrowDown,Eye,EyeOff,ShieldCheck,Check} from "lucide-react";
import {BusinessSectionHeading} from "@/components/BusinessSectionHeading";
import {KreyviSwitch} from "@/components/KreyviSwitch";
import {ACCESS_LABELS,LINK_TYPES,PROFILE_API,emptyProfile,profileRequest,profilePost,type ProfileDocument,type ProfileLink,type LinkType,type Access} from "@/lib/business-profile";
import "./business-profile.css";

type RecordData={document:ProfileDocument|null;version:number};
export function BusinessProfileEditor({business}:{business:string}){
 const [doc,setDoc]=useState<ProfileDocument>(emptyProfile),[version,setVersion]=useState(0),[loaded,setLoaded]=useState(false),[busy,setBusy]=useState(false),[error,setError]=useState(""),[notice,setNotice]=useState(""),[showPassword,setShowPassword]=useState(false),[retry,setRetry]=useState(0),[original,setOriginal]=useState("");
 const url=PROFILE_API+"?business="+encodeURIComponent(business);
 const dirty=loaded&&JSON.stringify(doc)!==original;
 useEffect(()=>{let live=true;setLoaded(false);setError("");setNotice("");setShowPassword(false);profileRequest<RecordData>(url).then(r=>{if(live){const d=r.document||emptyProfile();setDoc(d);setOriginal(JSON.stringify(d));setVersion(r.version);setLoaded(true)}}).catch(e=>{if(live)setError(e.message)});return()=>{live=false}},[url,retry]);
 function update(i:number,patch:Partial<ProfileLink>){setDoc(d=>({...d,links:d.links.map((l,j)=>i===j?{...l,...patch}:l)}));setNotice("")}
 function updateWifi(patch:Partial<ProfileDocument["wifi"]>){setDoc(d=>({...d,wifi:{...d.wifi,...patch}}));setNotice("")}
 function move(i:number,delta:number){setDoc(d=>{const links=[...d.links];[links[i],links[i+delta]]=[links[i+delta],links[i]];return {...d,links}});setNotice("")}
 async function save(){if(busy||!dirty)return;setBusy(true);setNotice("");setError("");try{const r=await profilePost<RecordData>({action:"save",business,version,document:doc});const d=r.document||emptyProfile();setDoc(d);setOriginal(JSON.stringify(d));setVersion(r.version);setNotice("Cambios guardados.");setShowPassword(false)}catch(e){setError((e as Error).message)}finally{setBusy(false)}}
 return <form className="profile-editor" onSubmit={e=>{e.preventDefault();void save()}}>
 {!loaded?<section className="panel-card"><BusinessSectionHeading icon={<Link2 size={22}/>} title="Enlaces y WiFi"/>{error?<><p role="alert" className="alert error">{error}</p><button type="button" className="button button-outline" onClick={()=>setRetry(n=>n+1)}>Reintentar</button></>:<p className="muted" role="status">Cargando configuración…</p>}</section>:<>
 <section className="panel-card profile-settings-card">
 <BusinessSectionHeading icon={<Link2 size={22}/>} title="Enlaces de interés" description="Comparte tus redes, reseñas y servicios desde el mismo QR."/>
 <fieldset disabled={busy} className="profile-fieldset form-stack">
 {doc.links.length===0&&<div className="profile-empty"><Link2 size={24}/><div><strong>Añade tu primer enlace</strong><p>Los enlaces visibles aparecerán en la ficha de tu negocio.</p></div></div>}
 {doc.links.map((l,i)=><div className="profile-edit-link" key={l.id}>
  <div className="profile-link-header"><div className="profile-link-name"><span className="profile-link-number">{i+1}</span><strong>{l.label||"Nuevo enlace"}</strong></div><div className="profile-edit-actions">
   <button type="button" className="profile-icon-button" title="Subir enlace" aria-label={"Subir enlace "+(i+1)} disabled={i===0} onClick={()=>move(i,-1)}><ArrowUp size={17}/></button>
   <button type="button" className="profile-icon-button" title="Bajar enlace" aria-label={"Bajar enlace "+(i+1)} disabled={i===doc.links.length-1} onClick={()=>move(i,1)}><ArrowDown size={17}/></button>
   <button type="button" className="profile-icon-button profile-delete" title="Eliminar enlace" aria-label={"Eliminar enlace "+(i+1)} onClick={()=>{setDoc(d=>({...d,links:d.links.filter((_,j)=>j!==i)}));setNotice("")}}><Trash2 size={17}/></button>
  </div></div>
  <div className="profile-form-grid">
   <label>Tipo de enlace<select value={l.type} onChange={e=>{const type=e.target.value as LinkType;update(i,{type,label:LINK_TYPES.find(x=>x[0]===type)?.[1]||l.label})}}>{LINK_TYPES.map(([v,n])=><option key={v} value={v}>{n}</option>)}</select></label>
   <label>Nombre visible<input required maxLength={100} value={l.label} onChange={e=>update(i,{label:e.target.value})}/></label>
   <label className="profile-wide">Dirección web<input type="url" required maxLength={2000} placeholder="https://…" value={l.url} onChange={e=>update(i,{url:e.target.value})}/></label>
  </div>
  <div className="profile-setting-inline"><label htmlFor={"profile-link-visible-"+l.id}>Mostrar en la ficha</label><KreyviSwitch id={"profile-link-visible-"+l.id} checked={l.visible} onChange={e=>update(i,{visible:e.target.checked})}/></div>
 </div>)}
 <div className="profile-add-row"><button type="button" className="button button-outline" disabled={doc.links.length>=20} onClick={()=>{setDoc(d=>({...d,links:[...d.links,{id:crypto.randomUUID(),type:"web",label:"Página web",url:"",visible:true}]}));setNotice("")}}><Plus size={18}/> Añadir enlace</button><small className="muted">{doc.links.length} de 20 enlaces</small></div>
 </fieldset></section>
 <section className="panel-card profile-settings-card">
 <BusinessSectionHeading icon={<Wifi size={22}/>} title="WiFi para clientes" description="Permite que tus clientes consulten el acceso a tu red de invitados."/>
 <fieldset disabled={busy} className="profile-fieldset form-stack">
 <div className="kreyvi-setting-row profile-wifi-toggle"><label htmlFor="profile-wifi-enabled"><strong>Mostrar WiFi en la ficha</strong><small>{doc.wifi.enabled?"La sección WiFi estará disponible para tus clientes.":"La sección WiFi no se mostrará en tu ficha."}</small></label><KreyviSwitch id="profile-wifi-enabled" checked={doc.wifi.enabled} onChange={e=>{updateWifi({enabled:e.target.checked});setShowPassword(false)}}/></div>
 {doc.wifi.enabled&&<><div className="profile-form-grid">
 <label>Nombre de la red (SSID)<input required maxLength={32} placeholder="Ej. Cafetería_Invitados" value={doc.wifi.ssid} onChange={e=>updateWifi({ssid:e.target.value})}/></label>
 <div className="profile-password-field"><label htmlFor="profile-wifi-password">Contraseña de invitados</label><div className="profile-password-wrap"><input id="profile-wifi-password" type={showPassword?"text":"password"} autoComplete="new-password" required minLength={8} maxLength={64} value={doc.wifi.password} onChange={e=>updateWifi({password:e.target.value})}/><button type="button" className="profile-icon-button" aria-label={showPassword?"Ocultar contraseña":"Mostrar contraseña"} onClick={()=>setShowPassword(v=>!v)}>{showPassword?<EyeOff size={18}/>:<Eye size={18}/>}</button></div></div>
 <label className="profile-wide">¿Quién puede consultar la contraseña?<select value={doc.wifi.access} onChange={e=>updateWifi({access:e.target.value as Access})}>{Object.entries(ACCESS_LABELS).map(([v,n])=><option key={v} value={v}>{n}</option>)}</select></label>
 </div>
 <div className="profile-access-note"><ShieldCheck size={20}/><div><strong>Protege la red de tu negocio</strong><p>Usa exclusivamente una red de invitados. La contraseña puede compartirse después de obtenerla.{doc.wifi.access==="nearby"?" La ubicación del navegador puede falsearse.":""}</p></div></div></>}
 </fieldset></section>
 <div className="panel-card profile-save-row"><div aria-live="polite">{notice?<span className="profile-save-confirm"><Check size={18}/>{notice}</span>:<span className="muted">{dirty?"Tienes cambios sin guardar.":"No hay cambios pendientes."}</span>}{error&&<p role="alert" className="alert error">{error}</p>}</div><button type="submit" className="button button-dark" disabled={busy||!dirty}>{busy?"Guardando…":"Guardar cambios"}</button></div>
 </>}
 </form>
}
