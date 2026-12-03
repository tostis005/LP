"use client";
import {useEffect,useLayoutEffect,useRef,useState,type ReactNode,type PointerEvent as ReactPointerEvent} from "react";
import {Barcode,Camera,ImagePlus,Star,X,Pencil,Trash2,Pipette,Maximize2,ArrowUpRight,SwitchCamera,Flashlight,ScanLine} from "lucide-react";
import type {IScannerControls} from "@zxing/browser";
import {grayscale} from "@/lib/external-barcode-pixels";
import {externalFormats,externalColors,type ExternalCard,type ExternalCode} from "@/lib/external-card-types";
import {barcodeReader,verifiedExternalCode,verifiedExternalPixels,verifiedDetectedCode,scanExternalPhoto,renderExternalCode,incompatible,regenerationFailed} from "@/lib/client/external-barcode";
import {readableCardText} from "@/lib/customer-card-contrast";
import {externalCards} from "@/lib/client/external-cards";
import {ScanCodeDialog} from "@/components/ScanCodeDialog";
import {animateCardDetail,cardCloseDuration,reducedCardMotion} from "@/lib/client/card-detail-transition";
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
// Live recovery complements ZXing's normal camera reader without changing accepted formats.
function recoverExternalFrame(video:HTMLVideoElement,canvas:HTMLCanvasElement,pass:number){
 const width=video.videoWidth,height=video.videoHeight;
 if(video.readyState<2||!width||!height)return;
 const variants=[
  [1,1,0,0],[.98,.42,0,0],[.72,.60,0,1],[1,1,1,0],
  [1,1,0,1],[.98,.55,0,2],[.8,.8,1,1],[1,1,0,2],
  [1,.45,0,1,-.24],[1,.45,0,1,.24],[.9,.6,0,0]
 ];
 const [wr,hr,rotate,enhancement,offset=0]=variants[pass%variants.length];
 const w=Math.max(1,Math.round(width*wr)),h=Math.max(1,Math.round(height*hr));
 const scale=Math.min(1,2400/Math.max(w,h));
 const cw=Math.max(1,Math.round(w*scale)),ch=Math.max(1,Math.round(h*scale));
 canvas.width=rotate?ch:cw;canvas.height=rotate?cw:ch;
 const ctx=canvas.getContext("2d",{willReadFrequently:true});if(!ctx)return;
 if(rotate){ctx.translate(ch,0);ctx.rotate(Math.PI/2)}
 const y=Math.max(0,Math.min(height-h,Math.floor((height-h)/2+height*offset)));
 ctx.drawImage(video,Math.floor((width-w)/2),y,w,h,0,0,cw,ch);
 const gray=grayscale(ctx.getImageData(0,0,canvas.width,canvas.height).data,canvas.width,canvas.height);
 if(enhancement){
  const histogram=new Uint32Array(256);for(const v of gray)histogram[v]++;
  const tail=Math.max(1,Math.floor(gray.length*.01));let low=0,high=255,total=0;
  while(low<255&&(total+=histogram[low])<tail)low++;
  total=0;while(high>0&&(total+=histogram[high])<tail)high--;
  const range=high-low;
  for(let i=0;i<gray.length;i++){
   const v=range>=16?Math.max(0,Math.min(255,Math.round((gray[i]-low)*255/range))):gray[i];
   gray[i]=enhancement===2?255-v:v;
  }
 }
 return verifiedExternalPixels(gray,canvas.width,canvas.height);
}
type DeviceBarcodeDetector={detect(source:HTMLVideoElement):Promise<{format:string;rawValue:string}[]>};
function deviceBarcodeDetector():DeviceBarcodeDetector|undefined{
 const Detector=(window as Window&{BarcodeDetector?:new()=>DeviceBarcodeDetector}).BarcodeDetector;
 try{return Detector?new Detector():undefined}catch{return undefined}
}
const preferredCameraKey="kreyvi.external.preferredCamera.v1";
function rememberExternalCamera(id:string){if(id)try{localStorage.setItem(preferredCameraKey,id)}catch{}}
function readPreferredCamera(){try{return localStorage.getItem(preferredCameraKey)||""}catch{return ""}}
function rearCameraRank(label:string){
 const name=label.toLowerCase();
 if(/front|facetime|user facing|delantera|frontal|selfie/.test(name))return -100;
 if(/ultra.?wide|ultra.?gran|ultra.?angular|telephoto|teleobjetivo|macro|depth|0[.,]5x/.test(name))return -30;
 if(/main|primary|principal|standard|1x/.test(name))return 30;
 if(/back camera|rear camera|cámara trasera|camara trasera|wide angle|gran angular/.test(name))return 20;
 return 0;
}
function externalCameraScore(track:MediaStreamTrack,label:string){
 const settings=track.getSettings();let capabilities:MediaTrackCapabilities&{focusMode?:string[]}={};
 try{capabilities=track.getCapabilities?.()||{}}catch{}
 const pixels=(capabilities.width?.max||settings.width||0)*(capabilities.height?.max||settings.height||0);
 return rearCameraRank(label)*10+Math.log2(Math.max(1,pixels))*8+(capabilities.focusMode?.includes("continuous")?45:0);
}
function externalCameraConstraints(id:string):MediaStreamConstraints{
 return {audio:false,video:{...(id?{deviceId:{exact:id}}:{facingMode:{ideal:"environment"}}),width:{ideal:2560},height:{ideal:1920},aspectRatio:{ideal:4/3},frameRate:{ideal:15,max:30}}};
}
function stopExternalStream(stream:MediaStream|undefined){stream?.getTracks().forEach(t=>t.stop())}
export function ExternalCardAdd({user,onClose,onSaved}:{user:string;onClose:()=>void;onSaved:(cards:ExternalCard[],id:string|null)=>void}){
 const [mode,setMode]=useState<"choose"|"camera"|"design">("camera"),[code,setCode]=useState<ExternalCode|null>(null),[name,setName]=useState(""),[color,setColor]=useState<string>(externalColors[0]),[busy,setBusy]=useState(false),[error,setError]=useState("");
 const video=useRef<HTMLVideoElement>(null),fileInput=useRef<HTMLInputElement>(null),captureInput=useRef<HTMLInputElement>(null),mounted=useRef(true),captureOpening=useRef(false),cameraSession=useRef("");
 const [cameraId,setCameraId]=useState(""),[activeCamera,setActiveCamera]=useState(""),[cameras,setCameras]=useState<MediaDeviceInfo[]>([]),[cameraReady,setCameraReady]=useState(false);
 const [scanHint,setScanHint]=useState(false),[torchAvailable,setTorchAvailable]=useState(false),[torchOn,setTorchOn]=useState(false);
 useEffect(()=>{mounted.current=true;return()=>{mounted.current=false}},[]);
 useEffect(()=>{
  const inputs=[fileInput.current,captureInput.current];
  const resume=()=>{if(mounted.current){captureOpening.current=false;setMode("camera")}};
  inputs.forEach(input=>input?.addEventListener("cancel",resume));
  return()=>inputs.forEach(input=>input?.removeEventListener("cancel",resume));
 },[]);
 useEffect(()=>{
  if(mode!=="camera"||!video.current)return;
  let cancelled=false,accepted=false,controls:IScannerControls|undefined,pass=0;
  let recoveryTimer:number|undefined,stream:MediaStream|undefined;
  let frameLoopStarted=false,nativePending=false;
  const nativeDetector=deviceBarcodeDetector();
  const element=video.current,canvas=document.createElement("canvas");
  captureOpening.current=false;setCameraReady(false);setScanHint(false);setTorchAvailable(false);setTorchOn(false);
  const abandoned=()=>cancelled||accepted||captureOpening.current;
  function accept(next:ExternalCode){
   if(abandoned())return;accepted=true;rememberExternalCamera(cameraSession.current);controls?.stop();stopExternalStream(stream);
   setCode(next);setMode("design");setError("");
  }
  function rejectNative(e:unknown){
   if(abandoned())return;
   if(e instanceof Error&&e.message.startsWith("Esta es una tarjeta")){
    accepted=true;controls?.stop();stopExternalStream(stream);setError(e.message);setMode("choose");
   }
  }
  function recover(){
   if(abandoned())return;
   if(element.readyState>=2&&element.videoWidth&&element.videoHeight&&!element.paused){
    if(nativeDetector&&!nativePending){
     nativePending=true;
     void nativeDetector.detect(element).then(results=>{
      if(abandoned())return;
      for(const hit of results){
       if(abandoned())break;
       try{accept(verifiedDetectedCode(hit.format,hit.rawValue))}catch(e){rejectNative(e)}
      }
     }).catch(()=>{}).finally(()=>{nativePending=false});
    }
    try{const next=recoverExternalFrame(element,canvas,pass++);if(next)accept(next)}catch(e){rejectNative(e)}
   }
   if(!abandoned())recoveryTimer=window.setTimeout(recover,300);
  }
  function startFrameLoop(){
   if(abandoned()||element.readyState<2||!element.videoWidth||element.paused)return;
   setCameraReady(true);
   if(!frameLoopStarted){frameLoopStarted=true;recoveryTimer=window.setTimeout(recover,0)}
  }
  element.addEventListener("loadeddata",startFrameLoop);
  element.addEventListener("playing",startFrameLoop);
  async function open(id:string){
   const next=await navigator.mediaDevices.getUserMedia(externalCameraConstraints(id));
   if(abandoned()){stopExternalStream(next);return undefined}
   stream=next;return next;
  }
  async function start(){
   // Use a manually selected or previously successful lens first. The first
   // visit evaluates rear cameras without relying on the browser's default.
   const preferred=cameraId||readPreferredCamera();
   let selected=preferred;
   try{await open(selected)}catch{if(abandoned())return;if(!selected)throw Error("camera");selected="";await open("")}
   if(abandoned()||!stream)return;
   let track=stream.getVideoTracks()[0],currentId=track.getSettings().deviceId||selected;
   let devices:MediaDeviceInfo[]=[];
   try{devices=(await navigator.mediaDevices.enumerateDevices()).filter(d=>d.kind==="videoinput"&&d.deviceId)}catch{}
   if(abandoned())return;
   const rear=devices.filter(d=>rearCameraRank(d.label)>-100);
   const options=rear.length>1?rear:devices;
   if(!selected&&rear.length>1&&currentId){
    const label=devices.find(d=>d.deviceId===currentId)?.label||track.label;
    let bestId=currentId,bestScore=externalCameraScore(track,label);
    // Limit probing to two alternative lenses, releasing each camera before
    // opening the next one (important on iOS and single-camera devices).
    const candidates=rear.filter(d=>d.deviceId!==currentId&&rearCameraRank(d.label)>=rearCameraRank(label)-10)
     .sort((a,b)=>rearCameraRank(b.label)-rearCameraRank(a.label)).slice(0,2);
    for(const candidate of candidates){
     if(abandoned())return;
     stopExternalStream(stream);stream=undefined;
     try{
      const probe=await open(candidate.deviceId);if(!probe||abandoned())return;
      const score=externalCameraScore(probe.getVideoTracks()[0],candidate.label);
      if(score>bestScore){bestScore=score;bestId=candidate.deviceId}
      currentId=candidate.deviceId;
     }catch{if(abandoned())return}
    }
    if(!stream||currentId!==bestId){
     stopExternalStream(stream);stream=undefined;
     try{await open(bestId)}catch{if(abandoned())return;await open("")}
    }
   }
   if(abandoned()||!stream)return;
   track=stream.getVideoTracks()[0];currentId=track.getSettings().deviceId||currentId;
   cameraSession.current=currentId;setActiveCamera(currentId);setCameras(options);
   try{
    const caps=track.getCapabilities?.() as (MediaTrackCapabilities&{focusMode?:string[];exposureMode?:string[];whiteBalanceMode?:string[];torch?:boolean})|undefined;
    if(caps?.torch===true)setTorchAvailable(true);
    const advanced:MediaTrackConstraintSet[]=[];
    if(caps?.focusMode?.includes("continuous"))advanced.push({focusMode:"continuous"} as MediaTrackConstraintSet);
    if(caps?.exposureMode?.includes("continuous"))advanced.push({exposureMode:"continuous"} as MediaTrackConstraintSet);
    if(caps?.whiteBalanceMode?.includes("continuous"))advanced.push({whiteBalanceMode:"continuous"} as MediaTrackConstraintSet);
    if(advanced.length)void track.applyConstraints({advanced}).catch(()=>{});
   }catch{}
   // The independent frame scanner must not depend on ZXing startup finishing.
   // Explicit playback also covers browsers that do not honor the autoplay attribute.
   element.srcObject=stream;
   element.muted=true;await element.play();
   if(abandoned()){stopExternalStream(stream);return}
   startFrameLoop();
   void barcodeReader().decodeFromStream(stream,element,(result,_error,control)=>{
    if(!result||abandoned())return;controls=control;
    try{accept(verifiedExternalCode(result))}catch(e){rejectNative(e)}
   }).then(c=>{
    controls=c;if(abandoned()){c.stop();stopExternalStream(stream);return}
    startFrameLoop();
   }).catch(()=>{
    // Keep scanning pixels even if the optional browser reader fails.
    if(!abandoned()){element.srcObject=stream;void element.play().then(startFrameLoop).catch(()=>{})}
   });
  }
  void start().catch(()=>{stopExternalStream(stream);if(!abandoned()){setError("No hemos podido abrir la cámara. Puedes tomar una foto o subir una imagen.");setMode("choose")}});
  const hintTimer=window.setTimeout(()=>{if(!abandoned())setScanHint(true)},10000);
  return()=>{cancelled=true;element.removeEventListener("loadeddata",startFrameLoop);element.removeEventListener("playing",startFrameLoop);window.clearTimeout(hintTimer);window.clearTimeout(recoveryTimer);controls?.stop();stopExternalStream(stream);if(element.srcObject===stream)element.srcObject=null;canvas.width=0;canvas.height=0}
 },[mode,cameraId]);
 function switchCamera(){
  const next=cameras[(cameras.findIndex(c=>c.deviceId===activeCamera)+1)%cameras.length];
  if(!next)return;rememberExternalCamera(next.deviceId);setCameraId(next.deviceId);
 }
 function openImagePicker(native:boolean){
  captureOpening.current=true;
  const stream=video.current?.srcObject;if(stream instanceof MediaStream)stopExternalStream(stream);
  setError("");setMode("choose");(native?captureInput:fileInput).current?.click();
 }
 async function toggleTorch(){
  const stream=video.current?.srcObject,track=stream instanceof MediaStream?stream.getVideoTracks()[0]:undefined;
  if(!track)return;
  try{await track.applyConstraints({advanced:[{torch:!torchOn} as MediaTrackConstraintSet]});if(mounted.current&&video.current?.srcObject===stream)setTorchOn(!torchOn)}catch{if(mounted.current)setTorchAvailable(false)}
 }
 async function photo(file:File){setBusy(true);setError("");try{const next=await scanExternalPhoto(file);if(mounted.current){setCode(next);setMode("design")}}catch(e){if(mounted.current)setError(e instanceof Error&&(e.message.startsWith("Elige")||e.message.startsWith("Esta es una tarjeta")||e.message===regenerationFailed)?e.message:incompatible)}finally{if(mounted.current)setBusy(false)}}
 async function save(){if(!code||busy)return;setBusy(true);setError("");try{const data=await externalCards(user,"create",{...code,name:name.trim(),color});if(mounted.current){onSaved(data.cards,data.id);onClose()}}catch(e){if(mounted.current)setError((e as Error).message)}finally{if(mounted.current)setBusy(false)}}
 return <Modal title="Añadir tarjeta de lealtad externa" onClose={()=>{if(!busy||mode!=="design")onClose()}}>
 {error&&<p role="alert" className="alert error">{error}</p>}
 <input ref={captureInput} type="file" accept="image/*" capture="environment" hidden onChange={e=>{const file=e.target.files?.[0];e.target.value="";if(file)void photo(file);else setMode("camera")}}/>
 <input ref={fileInput} type="file" accept="image/*" hidden onChange={e=>{const file=e.target.files?.[0];e.target.value="";if(file)void photo(file);else setMode("camera")}}/>
 {mode!=="design"&&<div className="external-scanner">
  {mode==="camera"?<><div className="external-scanner-view">
   <video ref={video} className="external-scan-video" autoPlay playsInline muted/>
   {cameraReady?<div className="external-scanner-target" aria-hidden="true"><i/><i/><i/><i/></div>:<div className="external-scanner-loading" role="status"><ScanLine size={30}/><span>Preparando cámara…</span></div>}
   {cameraReady&&<div className="external-scanner-tools">{cameras.length>1&&<button type="button" onClick={switchCamera} aria-label="Cambiar cámara"><SwitchCamera size={22}/><span>Cambiar</span></button>}{torchAvailable&&<button type="button" aria-label={torchOn?"Apagar linterna":"Encender linterna"} aria-pressed={torchOn} onClick={()=>void toggleTorch()}><Flashlight size={22}/><span>Linterna</span></button>}</div>}
  </div><p className="external-scanner-hint">{scanHint?"Seguimos buscando… Aleja un poco la tarjeta o cambia de cámara.":cameraReady?"Buscando código automáticamente…":"Coloca el código dentro del recuadro"}</p></>:<button type="button" className="external-scanner-retry" disabled={busy} onClick={()=>{setError("");setMode("camera")}}><ScanLine size={26}/><strong>{busy?"Leyendo imagen…":"Escanear código"}</strong></button>}
  <div className="external-scanner-actions">
   <button type="button" disabled={busy} onClick={()=>openImagePicker(true)}><Camera size={24}/><span>Tomar foto</span></button>
   <button type="button" disabled={busy} onClick={()=>openImagePicker(false)}><ImagePlus size={24}/><span>Subir imagen</span></button>
  </div>
  <p className="external-scanner-privacy">Solo guardamos el código de fidelización. No añadas tarjetas bancarias.</p>
 </div>}
 {mode==="design"&&code&&<form className="form-stack" onSubmit={e=>{e.preventDefault();void save()}}><div className="external-design-preview" style={{background:color,color:readableCardText(color,"#fff")}}><strong>{name.trim()||"Mi tarjeta"}</strong><small>Tarjeta personal · {externalFormats[code.format]}</small><ExternalCodeView code={code}/></div><label>Nombre del comercio<input required maxLength={60} value={name} onChange={e=>setName(e.target.value)} placeholder="Mi supermercado"/></label><label>Color</label><ColorFields color={color} onChange={setColor}/><button className="button button-dark" disabled={busy||!name.trim()}>{busy?"Guardando…":"Guardar tarjeta"}</button><button type="button" className="button button-outline" disabled={busy} onClick={()=>{setCode(null);setMode("camera")}}>Escanear otro código</button></form>}
 </Modal>;
}
export function ExternalCardFace({card,compact=false}:{card:ExternalCard;compact?:boolean}){
 return <><span className="customer-wallet-card-head"><span className="customer-wallet-logo"><Barcode size={22}/></span><strong>{card.name}</strong>{compact&&card.customer_favorite&&<Star size={17} fill="#f2ca7e" color="#f2ca7e"/>}{compact&&<ArrowUpRight size={19}/>}</span><div className="customer-wallet-card-body external-tab-body"><Barcode size={44}/><span>{externalFormats[card.format]}</span></div><span className="customer-wallet-card-foot"><span>Tarjeta personal</span></span>{compact&&<span className="customer-wallet-lower-label"><span className="customer-wallet-logo"><Barcode size={18}/></span><strong>{card.name}</strong><ArrowUpRight size={16}/></span>}</>;
}
export function ExternalCardDetail({card,user,onClose,onChanged,offline=false,transitionFrom,transitionTarget}:{card:ExternalCard;user:string;onClose:()=>void;onChanged?:(cards:ExternalCard[])=>void;offline?:boolean;transitionFrom?:DOMRect;transitionTarget?:()=>HTMLElement|null}){
 const [editing,setEditing]=useState(false),[name,setName]=useState(card.name),[color,setColor]=useState(card.color),[busy,setBusy]=useState(false),[error,setError]=useState(""),[expanded,setExpanded]=useState(false),[closing,setClosing]=useState(false);
 const previewRef=useRef<HTMLDivElement>(null),closeRef=useRef<HTMLButtonElement>(null),enlargeRef=useRef<HTMLButtonElement>(null);
 const animationRef=useRef<Animation|null>(null),closeTimer=useRef<ReturnType<typeof setTimeout>|null>(null),closingRef=useRef(false);
 useLayoutEffect(()=>{
  const preview=previewRef.current,from=transitionFrom||transitionTarget?.()?.getBoundingClientRect();
  if(preview)animationRef.current=animateCardDetail(preview,from);
  closeRef.current?.focus({preventScroll:true});
  return()=>{animationRef.current?.cancel();if(closeTimer.current!==null)clearTimeout(closeTimer.current)};
 },[card.id]);
 useEffect(()=>{const previous=document.body.style.overflow;document.body.style.overflow="hidden";return()=>{document.body.style.overflow=previous}},[]);
 function closeExpanded(){setExpanded(false);requestAnimationFrame(()=>enlargeRef.current?.focus({preventScroll:true}))}
 function finishClose(){onClose();transitionTarget?.()?.focus({preventScroll:true})}
 function closeCard(){
  if(closingRef.current||busy)return;
  if(reducedCardMotion()){finishClose();return}
  closingRef.current=true;setClosing(true);
  const preview=previewRef.current,target=transitionTarget?.()?.getBoundingClientRect();
  const panel=preview?.closest<HTMLElement>(".customer-card-detail-panel");if(panel)panel.scrollTop=0;
  if(preview){animationRef.current?.cancel();animationRef.current=animateCardDetail(preview,target,true)}
  closeTimer.current=setTimeout(finishClose,cardCloseDuration);
 }
 useEffect(()=>{const onEscape=(e:KeyboardEvent)=>{if(e.key==="Escape"){e.preventDefault();e.stopPropagation();if(expanded)closeExpanded();else closeCard()}};window.addEventListener("keydown",onEscape);return()=>window.removeEventListener("keydown",onEscape)},[expanded,busy,card.id]);
 async function change(action:"update"|"delete",input:Partial<ExternalCard>){setBusy(true);setError("");try{const result=await externalCards(user,action,{id:card.id,...input});onChanged?.(result.cards);setEditing(false);if(action==="delete")finishClose()}catch(e){setError((e as Error).message)}finally{setBusy(false)}}
 const visual=editing?{...card,name:name.trim()||card.name,color}:card;
 const linear=["ean13","ean8","upca","upce","code128","code39","code93","itf","codabar"].includes(card.format);
 return <>
 <div className={"modal-backdrop qr-modal-backdrop customer-card-detail-backdrop"+(closing?" is-closing":"")} onMouseDown={closeCard}>
 <div className="modal-card qr-modal customer-card-detail-panel external-card-detail-panel" role="dialog" aria-modal={!expanded} aria-label={"Tarjeta y código de "+card.name} onMouseDown={e=>e.stopPropagation()} inert={expanded}>
 <div className="customer-card-detail-header"><h2>Tu tarjeta</h2><div className="customer-card-header-actions">{!offline&&<button type="button" className={"customer-card-favorite"+(card.customer_favorite?" is-favorite":"")} aria-label={card.customer_favorite?"Quitar de destacadas":"Destacar tarjeta"} aria-pressed={card.customer_favorite} disabled={busy} onClick={()=>void change("update",{customer_favorite:!card.customer_favorite})}><Star size={22} fill={card.customer_favorite?"currentColor":"none"}/></button>}<button ref={closeRef} type="button" className="modal-close" aria-label="Cerrar" disabled={busy} onClick={closeCard}><X size={20}/></button></div></div>
 <div ref={previewRef} className="loyally-modal-card-preview merchant-card-detail"><div className="external-card-face customer-wallet-external" style={{backgroundColor:visual.color,color:readableCardText(visual.color,"#fff")}}><ExternalCardFace card={visual}/></div></div>
 <div className="customer-card-detail-body">
 <section className="customer-card-qr-section external-code-section" aria-label="Código personal"><button ref={enlargeRef} type="button" className="qr-enlarge-button" onClick={()=>setExpanded(true)} aria-label={"Ampliar código de "+card.name}><ExternalCodeView code={card}/><span className="qr-enlarge-hint"><Maximize2 size={16}/> Mostrar mi código en caja</span></button></section>
 <p className="external-detail-note muted">Tarjeta personal · El saldo y las recompensas los gestiona el comercio.</p>
 {error&&<p role="alert" className="alert error">{error}</p>}
 {!offline&&(editing?<form className="form-stack" onSubmit={e=>{e.preventDefault();void change("update",{name:name.trim(),color})}}><label>Nombre<input required maxLength={60} value={name} onChange={e=>setName(e.target.value)}/></label><ColorFields color={color} onChange={setColor}/><button className="button button-dark" disabled={busy||!name.trim()}>Guardar cambios</button><button type="button" className="button button-outline" disabled={busy} onClick={()=>{setName(card.name);setColor(card.color);setEditing(false)}}>Cancelar</button></form>:<div className="external-detail-actions"><button type="button" disabled={busy} onClick={()=>{setName(card.name);setColor(card.color);setEditing(true)}}><Pencil size={17}/> Editar tarjeta</button><button type="button" disabled={busy} onClick={()=>{if(confirm("¿Eliminar esta tarjeta personal de Kreyvi?"))void change("delete",{})}}><Trash2 size={17}/> Eliminar tarjeta</button></div>)}
 </div></div></div>
 {expanded&&<ScanCodeDialog title={card.name} linear={linear} onClose={closeExpanded}><div className="external-fullscreen-code"><ExternalCodeView code={card}/></div></ScanCodeDialog>}
 </>;
}
