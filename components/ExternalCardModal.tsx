"use client";
import {useEffect,useRef,useState,type ReactNode,type PointerEvent as ReactPointerEvent} from "react";
import {Barcode,Camera,ImagePlus,Star,X,Pencil,Trash2,Pipette} from "lucide-react";
import type {IScannerControls} from "@zxing/browser";
import {externalFormats,externalColors,type ExternalCard,type ExternalCode} from "@/lib/external-card-types";
import {barcodeReader,verifiedExternalCode,scanExternalPhoto,renderExternalCode,incompatible,regenerationFailed} from "@/lib/client/external-barcode";
import {readableCardText} from "@/lib/customer-card-contrast";
import {externalCards} from "@/lib/client/external-cards";
export function ExternalCodeView({code}:{code:ExternalCode}){
 const canvas=useRef<HTMLCanvasElement>(null),[failed,setFailed]=useState(false);
 useEffect(()=>{try{if(canvas.current)renderExternalCode(canvas.current,code);setFailed(false)}catch{setFailed(true)}},[code.format,code.value]);
 return <div className="external-code-view"><canvas ref={canvas} hidden={failed} aria-label={"Código "+externalFormats[code.format]}/>{failed&&<p role="alert">No se ha podido generar el código.</p>}<small>{code.value.length<=80?code.value:externalFormats[code.format]}</small></div>;
}
function Modal({title,onClose,children}:{title:string;onClose:()=>void;children:ReactNode}){
 const dialog=useRef<HTMLDialogElement>(null);
 useEffect(()=>{const d=dialog.current;d?.showModal();return()=>{d?.close()}},[]);
 return <dialog className="external-card-dialog" ref={dialog} onCancel={e=>{e.preventDefault();onClose()}}><div className="external-dialog-head"><h2>{title}</h2><button type="button" className="external-icon-button" onClick={onClose} aria-label="Cerrar"><X size={22}/></button></div>{children}</dialog>;
}
// A single visual panel: pick a point directly, with no separate sliders or numeric inputs.
function panelColor(x:number,y:number){
 const clamp=(v:number)=>Math.max(0,Math.min(1,v));x=clamp(x);y=clamp(y);
 const stops=[[255,0,0],[255,255,0],[0,255,0],[0,255,255],[0,0,255],[255,0,255],[255,0,0]];
 const segment=Math.min(5,Math.floor(x*6)),t=x*6-segment;
 return "#"+stops[segment].map((v,i)=>{const base=v+(stops[segment+1][i]-v)*t;return Math.round(y<.5?255+(base-255)*y*2:base*(2-2*y)).toString(16).padStart(2,"0")}).join("");
}
function ColorFields({color,onChange}:{color:string;onChange:(v:string)=>void}){
 const [expanded,setExpanded]=useState(false),[point,setPoint]=useState<{x:number;y:number}|null>(null);
 function choose(x:number,y:number){const p={x:Math.max(0,Math.min(1,x)),y:Math.max(0,Math.min(1,y))};setPoint(p);onChange(panelColor(p.x,p.y))}
 function pick(e:ReactPointerEvent<HTMLDivElement>){const r=e.currentTarget.getBoundingClientRect();choose((e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height)}
 return <div className="external-color-field">
 <div className="external-colors" aria-label="Color de la tarjeta">{externalColors.map(c=><button key={c} type="button" style={{background:c,color:readableCardText(c,"#fff")}} aria-label={"Color "+c} aria-pressed={color.toLowerCase()===c.toLowerCase()} onClick={()=>{setPoint(null);onChange(c)}}>{color.toLowerCase()===c.toLowerCase()?"✓":""}</button>)}</div>
 <button type="button" className="external-custom-color" aria-expanded={expanded} onClick={()=>setExpanded(v=>!v)}><Pipette size={18}/><span>Color personalizado</span><span className="external-current-color" style={{background:color}}/><span aria-hidden="true">{expanded?"−":"+"}</span></button>
 {expanded&&<div className="external-color-panel"><div className="external-color-spectrum" role="button" tabIndex={0} aria-label="Elegir color en el panel. Usa las flechas del teclado para desplazarte." onPointerDown={e=>{e.preventDefault();e.currentTarget.setPointerCapture(e.pointerId);pick(e)}} onPointerMove={e=>{if(e.currentTarget.hasPointerCapture(e.pointerId))pick(e)}} onKeyDown={e=>{const moves:Record<string,[number,number]>={ArrowLeft:[-.02,0],ArrowRight:[.02,0],ArrowUp:[0,-.02],ArrowDown:[0,.02]};const move=moves[e.key];if(move){e.preventDefault();choose((point?.x??.5)+move[0],(point?.y??.5)+move[1])}}}>{point&&<span className="external-color-marker" style={{left:point.x*100+"%",top:point.y*100+"%",background:color}}/>}</div>
 <div className="external-neutral-colors" aria-label="Colores neutros">{["#ffffff","#eeeeee","#cccccc","#999999","#666666","#333333","#000000"].map(c=><button key={c} type="button" aria-label={"Color "+c} aria-pressed={color.toLowerCase()===c} style={{background:c,color:readableCardText(c,"#fff")}} onClick={()=>{setPoint(null);onChange(c)}}>{color.toLowerCase()===c?"✓":""}</button>)}</div>
 <button type="button" className="button button-outline button-sm" onClick={()=>setExpanded(false)}>Listo</button></div>}
 </div>;
}
export function ExternalCardAdd({user,onClose,onSaved}:{user:string;onClose:()=>void;onSaved:(cards:ExternalCard[],id:string|null)=>void}){
 const [mode,setMode]=useState<"choose"|"camera"|"design">("choose"),[code,setCode]=useState<ExternalCode|null>(null),[name,setName]=useState(""),[color,setColor]=useState<string>(externalColors[0]),[busy,setBusy]=useState(false),[error,setError]=useState("");
 const video=useRef<HTMLVideoElement>(null),fileInput=useRef<HTMLInputElement>(null),mounted=useRef(true);
 useEffect(()=>{mounted.current=true;return()=>{mounted.current=false}},[]);
 useEffect(()=>{
  if(mode!=="camera"||!video.current)return;
  let cancelled=false,accepted=false,controls:IScannerControls|undefined;
  const element=video.current;
  barcodeReader().decodeFromConstraints({audio:false,video:{facingMode:{ideal:"environment"}}},element,(result,_error,control)=>{
   if(!result||cancelled||accepted)return;accepted=true;control.stop();
   try{setCode(verifiedExternalCode(result));setMode("design");setError("")}catch(e){setError(e instanceof Error&&(e.message.startsWith("Esta es una tarjeta")||e.message===regenerationFailed)?e.message:incompatible);setMode("choose")}
  }).then(c=>{controls=c;if(cancelled||accepted)c.stop()}).catch(()=>{if(!cancelled){setError("No se ha podido abrir la cámara. Comprueba los permisos o importa una fotografía.");setMode("choose")}});
  const timer=window.setTimeout(()=>{if(!cancelled&&!accepted){setError(incompatible);setMode("choose")}},30000);
  return()=>{cancelled=true;window.clearTimeout(timer);controls?.stop();const stream=element.srcObject;if(typeof MediaStream!=="undefined"&&stream instanceof MediaStream)stream.getTracks().forEach(t=>t.stop())}
 },[mode]);
 async function photo(file:File){setBusy(true);setError("");try{const next=await scanExternalPhoto(file);if(mounted.current){setCode(next);setMode("design")}}catch(e){if(mounted.current)setError(e instanceof Error&&(e.message.startsWith("Elige")||e.message.startsWith("Esta es una tarjeta")||e.message===regenerationFailed)?e.message:incompatible)}finally{if(mounted.current)setBusy(false)}}
 async function save(){if(!code||busy)return;setBusy(true);setError("");try{const data=await externalCards(user,"create",{...code,name:name.trim(),color});if(mounted.current){onSaved(data.cards,data.id);onClose()}}catch(e){if(mounted.current)setError((e as Error).message)}finally{if(mounted.current)setBusy(false)}}
 return <Modal title="Añadir tarjeta externa" onClose={()=>{if(!busy||mode!=="design")onClose()}}>
 {error&&<p role="alert" className="alert error">{error}</p>}
 {mode==="choose"&&<><button type="button" className="external-import-option" disabled={busy} onClick={()=>{setError("");setMode("camera")}}><Camera size={23}/><span><strong>Escanear código</strong><small>Utiliza la cámara</small></span></button><button type="button" className="external-import-option" disabled={busy} onClick={()=>fileInput.current?.click()}><ImagePlus size={23}/><span><strong>{busy?"Leyendo imagen…":"Importar fotografía"}</strong><small>Foto o captura de pantalla</small></span></button><input ref={fileInput} type="file" accept="image/*" hidden onChange={e=>{const file=e.target.files?.[0];e.target.value="";if(file)void photo(file)}}/><p className="muted">La imagen se lee en tu dispositivo y se descarta. Solo guardamos el código de fidelización estático.</p></>}
 {mode==="camera"&&<><video ref={video} className="external-scan-video" autoPlay playsInline muted/><p>Centra el código dentro de la cámara.</p><button type="button" className="button button-outline" onClick={()=>setMode("choose")}>Volver</button></>}
 {mode==="design"&&code&&<form className="form-stack" onSubmit={e=>{e.preventDefault();void save()}}><div className="external-design-preview" style={{background:color,color:readableCardText(color,"#fff")}}><strong>{name.trim()||"Mi tarjeta"}</strong><small>Tarjeta personal · {externalFormats[code.format]}</small><ExternalCodeView code={code}/></div><label>Nombre del comercio<input required maxLength={60} value={name} onChange={e=>setName(e.target.value)} placeholder="Mi supermercado"/></label><label>Color</label><ColorFields color={color} onChange={setColor}/><button className="button button-dark" disabled={busy||!name.trim()}>{busy?"Guardando…":"Guardar tarjeta"}</button><button type="button" className="button button-outline" disabled={busy} onClick={()=>{setCode(null);setMode("choose")}}>Escanear otro código</button></form>}
 </Modal>;
}
export function ExternalCardDetail({card,user,onClose,onChanged,offline=false}:{card:ExternalCard;user:string;onClose:()=>void;onChanged?:(cards:ExternalCard[])=>void;offline?:boolean}){
 const [editing,setEditing]=useState(false),[name,setName]=useState(card.name),[color,setColor]=useState(card.color),[busy,setBusy]=useState(false),[error,setError]=useState("");
 async function change(action:"update"|"delete",input:Partial<ExternalCard>){setBusy(true);setError("");try{const result=await externalCards(user,action,{id:card.id,...input});onChanged?.(result.cards);setEditing(false);if(action==="delete")onClose()}catch(e){setError((e as Error).message)}finally{setBusy(false)}}
 return <Modal title={card.name} onClose={onClose}><div className="external-design-preview" style={{background:editing?color:card.color,color:readableCardText(editing?color:card.color,"#fff")}}><strong><Barcode size={20}/> {editing?name||card.name:card.name}</strong><small>Tarjeta personal · {externalFormats[card.format]}</small><ExternalCodeView code={card}/></div><p className="muted">Muestra este código en caja. El saldo y las recompensas los gestiona el comercio.</p>{error&&<p role="alert" className="alert error">{error}</p>}{!offline&&<>{editing?<form className="form-stack" onSubmit={e=>{e.preventDefault();void change("update",{name:name.trim(),color})}}><label>Nombre<input required maxLength={60} value={name} onChange={e=>setName(e.target.value)}/></label><ColorFields color={color} onChange={setColor}/><button className="button button-dark" disabled={busy||!name.trim()}>Guardar cambios</button></form>:<div className="external-detail-actions"><button type="button" disabled={busy} onClick={()=>void change("update",{customer_favorite:!card.customer_favorite})}><Star size={18} fill={card.customer_favorite?"currentColor":"none"}/> {card.customer_favorite?"Quitar favorita":"Favorita"}</button><button type="button" disabled={busy} onClick={()=>setEditing(true)}><Pencil size={17}/> Editar</button><button type="button" disabled={busy} onClick={()=>{if(confirm("¿Eliminar esta tarjeta personal de Kreyvi?"))void change("delete",{})}}><Trash2 size={17}/> Eliminar</button></div>}</>}</Modal>;
}
