"use client";
import {useRef,useState} from "react";
import {QRCodeSVG} from "qrcode.react";
import {Download,FileText,Copy,Check,Store,Utensils,PanelsTopLeft} from "lucide-react";
import type {Business,Program} from "@/lib/types";
import {publicJoinUrl} from "@/lib/public-url";
import {POSTER_SIZES,posterPdf,rasterPoster,canvasBlob,downloadPoster,type PosterSize} from "@/lib/counter-poster-export";

const wine="#5E1A2B",gold="#D9A23A";
type Material="mostrador"|"mesa"|"escaparate";
const materials=[
 {id:"mostrador",title:"QR para mostrador",subtitle:"Expositor de sobremesa",size:"A6",icon:Store,headline:["Escanea y","acumula."],hint:"Escanea y empieza",note:"Imprime al 100 % y coloca el cartel en un expositor vertical, cerca de la caja."},
 {id:"mesa",title:"QR para las mesas",subtitle:"Tarjeta compacta de mesa",size:"A7",icon:Utensils,headline:["Cada visita","tiene premio."],hint:"Escanea desde tu mesa",note:"Imprime al 100 % para un soporte de mesa. El QR abre la tarjeta de fidelización, no un pedido."},
 {id:"escaparate",title:"Cartel para escaparate",subtitle:"Cartel de entrada o pared",size:"A4",icon:PanelsTopLeft,headline:["Vuelve.","Y gana."],hint:"Escanea y empieza",note:"Imprime al 100 % en A4 o A5 y coloca el cartel a una altura cómoda para escanear."}
] as const;
export function CounterPoster({business}:{business:Business;program:Program}){
 const [material,setMaterial]=useState<Material>("mostrador"),[size,setSize]=useState<PosterSize>("A6"),[busy,setBusy]=useState(false),[error,setError]=useState(""),[copied,setCopied]=useState(false);
 const ref=useRef<SVGSVGElement>(null);
 const active=materials.find(x=>x.id===material)!;
 const paper=POSTER_SIZES[size],height=105*paper.height/paper.width;
 const url=publicJoinUrl(business.slug);
 async function save(format:"pdf"|"png"){
  if(!ref.current||busy)return;setBusy(true);setError("");
  try{const canvas=await rasterPoster(ref.current,size);const name="kreyvi-"+material+"-"+business.slug+"-"+size.toLowerCase();
   if(format==="png")downloadPoster(await canvasBlob(canvas,"image/png"),name+".png");
   else{const jpeg=await canvasBlob(canvas,"image/jpeg");downloadPoster(posterPdf(new Uint8Array(await jpeg.arrayBuffer()),canvas,size),name+".pdf")}
  }catch(e){setError(e instanceof Error?e.message:"No se pudo generar el cartel.")}finally{setBusy(false)}
 }
 return <div className="material-hub">
  <header className="material-intro"><span className="eyebrow">HAZ CRECER TU COMUNIDAD</span><h3>Tu fidelización, en cada rincón.</h3><p>Elige un soporte listo para imprimir. Todos llevan al enlace de inscripción de tu negocio y siguen funcionando aunque cambies tus recompensas.</p></header>
  <div className="material-options" role="group" aria-label="Tipo de material">{materials.map(item=><button type="button" key={item.id} disabled={busy} aria-pressed={material===item.id} onClick={()=>{setMaterial(item.id);setSize(item.size);setError("")}}><span className="material-option-icon"><item.icon size={22}/></span><strong>{item.title}</strong><small>{item.subtitle}</small>{material===item.id&&<Check size={17} className="material-check"/>}</button>)}</div>
  <section className="panel-card counter-poster-panel">
   <div className="counter-poster-controls"><span className="eyebrow">PERSONALIZA TU SOPORTE</span><h3>{active.title}</h3><p>{active.note}</p>
   <label>Formato de impresión<select value={size} onChange={e=>setSize(e.target.value as PosterSize)} disabled={busy}>{(Object.keys(POSTER_SIZES) as PosterSize[]).map(id=><option key={id} value={id}>{id} · {POSTER_SIZES[id].width} × {POSTER_SIZES[id].height} mm</option>)}</select></label>
   <div className="counter-poster-actions"><button type="button" className="button button-dark" disabled={busy} onClick={()=>void save("pdf")}><FileText size={18}/> {busy?"Preparando…":"Descargar PDF"}</button><button type="button" className="button button-outline" disabled={busy} onClick={()=>void save("png")}><Download size={18}/> Descargar PNG</button><button type="button" className="button button-outline" onClick={async()=>{try{await navigator.clipboard.writeText(url);setCopied(true)}catch{setError("No se pudo copiar. Abre el enlace que aparece debajo.")}}}>{copied?<Check size={17}/>:<Copy size={17}/>} {copied?"Enlace copiado":"Copiar enlace"}</button></div>
   <a className="counter-poster-link" href={url} target="_blank" rel="noreferrer">{url}</a>
   <p className="counter-poster-note">PDF a tamaño real · PNG a 300 ppp · QR negro de alto contraste con margen de lectura.</p>
   {error&&<div className="alert error" role="alert">{error}</div>}
   </div>
   <div className="counter-poster-preview"><div className="material-preview-label"><span>VISTA PREVIA</span><strong>{size} · {paper.width} × {paper.height} mm</strong></div><svg ref={ref} xmlns="http://www.w3.org/2000/svg" viewBox={"0 0 105 "+height} width={paper.width+"mm"} height={paper.height+"mm"} role="img" aria-label={active.title+" de "+business.name} fontFamily="Arial, sans-serif">
    <rect width="105" height={height} fill={wine}/>
    <rect x="4" y="4" width="97" height={height-8} rx="3" fill="none" stroke="#ad6676" strokeWidth=".35"/>
    <path d="M75 5a28 28 0 0 1 25 25M83 5a19 19 0 0 1 17 17" stroke={gold} strokeWidth=".5" fill="none" opacity=".8"/>
    <rect x="8" y="8" width="34" height="10" rx="5" fill="#fffdf9"/>
    <image href="/brand/kreyv-pegada-vino-mostaza-claro.svg" x="13" y="10" width="24" height="6" preserveAspectRatio="xMidYMid meet"/>
    <g textAnchor="middle">
     <text x="52.5" y="28" fill={gold} fontSize="3.1" fontWeight="700" letterSpacing=".65">TU CLUB DE RECOMPENSAS</text>
     <text x="52.5" y="41" fill="#fffdf9" fontSize="10.1" fontWeight="800" letterSpacing="-.35">{active.headline[0]}</text>
     <text x="52.5" y="52" fill={gold} fontSize="10.1" fontWeight="800" letterSpacing="-.35">{active.headline[1]}</text>
     <text x="52.5" y="61" fill="#fffdf9" fontSize="3.4">Consigue tu tarjeta digital gratis.</text>
    </g>
    <rect x="16" y="65" width="73" height="66" rx="7" fill="#fff"/>
    <svg x="22.5" y="68" width="60" height="60" viewBox="0 0 360 360"><QRCodeSVG value={url} size={360} level="M" marginSize={4} fgColor="#000000" bgColor="#ffffff"/></svg>
    <g textAnchor="middle" fill="#fffdf9">
     <text x="52.5" y="137" fontSize="4" fontWeight="800">{active.hint}</text>
     <text x="52.5" y="143" fontSize="2.75">Sin descargar ninguna app · kreyviapp.com</text>
    </g>
   </svg></div>
  </section>
 </div>;
}
