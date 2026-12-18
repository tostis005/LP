"use client";
import {useEffect,useRef,useState} from "react";
import {QRCodeSVG} from "qrcode.react";
import {ArrowUpRight,Copy,Download,Check,QrCode} from "lucide-react";
import {DEMO_STAND_CODE,DEMO_STAND_URL} from "@/lib/demo-stand";
import {publicJoinUrl} from "@/lib/public-url";

type Business={id:string;name:string;slug:string};
type Stand={code:string;business_id:string|null;updated_at:string;name:string|null;slug:string|null;available:boolean};
type Data={stand:Stand;businesses:Business[]};
const endpoint="/api/local/admin/physical-stand";
async function request(init?:RequestInit):Promise<Data>{
 const response=await fetch(endpoint,{cache:"no-store",...init});
 const data=await response.json();
 if(!response.ok)throw new Error(data.error||"No se pudo cargar el stand.");
 return data as Data;
}
export function AdminDemoStand(){
 const [data,setData]=useState<Data|null>(null),[selected,setSelected]=useState(""),[search,setSearch]=useState("");
 const [loading,setLoading]=useState(true),[saving,setSaving]=useState(false),[error,setError]=useState(""),[notice,setNotice]=useState("");
 const qr=useRef<SVGSVGElement>(null);
 useEffect(()=>{let alive=true;request().then(value=>{if(alive){setData(value);setSelected(value.stand.business_id||"")}}).catch(e=>{if(alive)setError(e instanceof Error?e.message:"No se pudo cargar el stand.")}).finally(()=>{if(alive)setLoading(false)});return()=>{alive=false}},[]);
 const stand=data?.stand;
 const businesses=data?.businesses||[];
 const needle=search.trim().toLocaleLowerCase("es");
 const matching=businesses.filter(b=>b.id===selected||!needle||(b.name+" "+b.slug).toLocaleLowerCase("es").includes(needle));
 const pending=businesses.find(b=>b.id===selected);
 const unavailable=!!selected&&!pending;
 const changed=!!stand&&selected!==(stand.business_id||"");
 async function save(e:React.FormEvent){
  e.preventDefault();if(!changed||saving||unavailable)return;
  setSaving(true);setError("");setNotice("");
  try{
   const result=await request({method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({businessId:selected||null})});
   setData(result);setSelected(result.stand.business_id||"");setNotice("Destino guardado. El QR y el NFC no cambian.");
  }catch(e){setError(e instanceof Error?e.message:"No se pudo guardar el destino.")}finally{setSaving(false)}
 }
 async function copy(){
  setError("");setNotice("");
  try{await navigator.clipboard.writeText(DEMO_STAND_URL);setNotice("URL permanente copiada.")}
  catch{setError("No se pudo copiar; selecciona la URL que aparece en pantalla.")}
 }
 function download(){
  if(!qr.current)return;
  const svg=qr.current.cloneNode(true) as SVGSVGElement;
  svg.setAttribute("xmlns","http://www.w3.org/2000/svg");
  svg.setAttribute("shape-rendering","crispEdges");
  const objectUrl=URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(svg)],{type:"image/svg+xml;charset=utf-8"}));
  const a=document.createElement("a");a.href=objectUrl;a.download="kreyvi-stand-"+DEMO_STAND_CODE+".svg";a.click();setTimeout(()=>URL.revokeObjectURL(objectUrl),1000);
 }
 return <div className="admin-grid" style={{alignItems:"start"}}>
  <section className="panel-card">
   <div className="content-heading"><div><h2>Stand de demostración</h2><p className="muted">El mismo enlace impreso y programado en el NFC, para cualquier negocio.</p></div><QrCode size={24}/></div>
   <div style={{display:"grid",justifyItems:"center",gap:16,padding:"20px 0"}}>
    <div style={{background:"#fff",border:"1px solid var(--brand-border)",borderRadius:16,padding:12,maxWidth:"100%"}}><QRCodeSVG ref={qr} value={DEMO_STAND_URL} size={240} marginSize={4} level="M" bgColor="#ffffff" fgColor="#000000" style={{display:"block",maxWidth:"100%",height:"auto"}}/></div>
    <strong>{DEMO_STAND_CODE}</strong>
    <a href={DEMO_STAND_URL} target="_blank" rel="noreferrer" style={{overflowWrap:"anywhere"}}>{DEMO_STAND_URL}</a>
    <div style={{display:"flex",flexWrap:"wrap",justifyContent:"center",gap:8}}>
     <button className="button button-outline" type="button" onClick={()=>void copy()}><Copy size={17}/> Copiar URL</button>
     <button className="button button-outline" type="button" onClick={download}><Download size={17}/> Descargar QR SVG</button>
     <a className="button button-outline" href={DEMO_STAND_URL} target="_blank" rel="noreferrer">Probar enlace <ArrowUpRight size={17}/></a>
    </div>
   </div>
   <p className="muted">Imprime este QR y usa exactamente la misma URL al escribir el chip NFC. No es necesario volver a fabricar el stand cuando cambies el destino.</p>
  </section>
  <section className="panel-card">
   <h2>Destino del stand</h2>
   <p className="muted">Solo la administración puede cambiarlo. El enlace abre la ficha pública de fidelización del negocio seleccionado.</p>
   {loading?<p>Cargando destino…</p>:stand?<form className="form-stack" onSubmit={save}>
    <div className="overview-stat"><span>Destino actual</span><strong>{stand.business_id?(stand.name||"Negocio asignado"):"Sin asignar"}</strong></div>
    {stand.available&&stand.slug?<a href={publicJoinUrl(stand.slug)} target="_blank" rel="noreferrer" style={{overflowWrap:"anywhere"}}>{publicJoinUrl(stand.slug)} <ArrowUpRight size={14}/></a>:<p className="muted">{stand.business_id?"El negocio asignado no está disponible públicamente.":"Mientras no esté asignado, el enlace muestra un aviso de stand inactivo."}</p>}
    <label>Buscar negocio<input placeholder="Nombre o identificador" value={search} onChange={e=>setSearch(e.target.value)} disabled={saving}/></label>
    <label>Negocio<select value={selected} onChange={e=>setSelected(e.target.value)} disabled={saving}>
     <option value="">Sin asignar</option>
     {unavailable&&<option value={selected} disabled>{stand.name||"Negocio asignado"} (no disponible)</option>}
     {matching.map(b=><option value={b.id} key={b.id}>{b.name} · {b.slug}</option>)}
    </select></label>
    {needle&&!matching.length&&<p className="muted">No hay negocios publicados que coincidan.</p>}
    {changed&&pending&&<p className="muted">Nuevo destino: {publicJoinUrl(pending.slug)}</p>}
    <button className="button button-dark" type="submit" disabled={!changed||saving||unavailable}><Check size={17}/>{saving?"Guardando…":"Guardar destino"}</button>
   </form>:<p className="muted">No se pudo cargar la configuración del destino.</p>}
   {error&&<div className="alert error" role="alert">{error}</div>}
   {notice&&<p role="status" style={{color:"var(--color-success)",fontWeight:600}}>{notice}</p>}
  </section>
 </div>;
}
