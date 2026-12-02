"use client";
import {useEffect,useRef,useState} from "react";
import {Bell,BellOff,CheckCircle2,ShieldCheck} from "lucide-react";
import {showActionToast} from "@/lib/action-toast";

type Preference={business_id:string;business_name:string;opted_in:boolean};
type Config={enabled:boolean;publicKey:string};

class PushRequestError extends Error {
 constructor(message:string,readonly status:number){super(message);this.name="PushRequestError";}
}
function keyBytes(value:string):Uint8Array{
 const padded=(value+"=".repeat((4-value.length%4)%4)).replace(/-/g,"+").replace(/_/g,"/");
 return Uint8Array.from(atob(padded),c=>c.charCodeAt(0));
}
function sameServerKey(current:ArrayBuffer|null,key:string){
 if(!current)return false;
 const a=new Uint8Array(current),b=keyBytes(key);
 return a.length===b.length&&a.every((byte,index)=>byte===b[index]);
}
async function jsonRequest(path:string,init?:RequestInit){
 const res=await fetch(path,{credentials:"same-origin",cache:"no-store",...init});
 const data=await res.json() as {error?:string;[key:string]:unknown};
 if(!res.ok||data.error)throw new PushRequestError(data.error||"No se pudo completar la solicitud.",res.status);
 return data;
}
function postPush(path:string,body:Record<string,unknown>){
 return jsonRequest(path,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body)});
}
async function register(sub:PushSubscription){
 await postPush("/api/local/push/preferences",{action:"subscribe",endpoint:sub.endpoint,keys:sub.toJSON().keys});
}
async function clearOldSubscription(sub:PushSubscription){
 const endpoint=sub.endpoint;
 const removed=await sub.unsubscribe();
 if(!removed)throw new Error("No se pudo renovar la suscripción del dispositivo. Vuelve a intentarlo.");
 // Se retira solo un endpoint obsoleto; no se modifican los consentimientos de los negocios.
 await postPush("/api/local/push/preferences",{action:"unsubscribe",endpoint}).catch(()=>{});
}
async function ensureSubscription(reg:ServiceWorkerRegistration,publicKey:string,renew=false){
 let sub=await reg.pushManager.getSubscription();
 if(sub&&(renew||!sameServerKey(sub.options.applicationServerKey,publicKey))){
  await clearOldSubscription(sub);
  sub=null;
 }
 if(!sub)sub=await reg.pushManager.subscribe({
  userVisibleOnly:true,applicationServerKey:keyBytes(publicKey) as BufferSource
 });
 await register(sub);
 return sub;
}
function withTimeout<T>(promise:Promise<T>,ms:number,message:string):Promise<T>{
 return new Promise((resolve,reject)=>{const timer=window.setTimeout(()=>reject(new Error(message)),ms);promise.then(value=>{window.clearTimeout(timer);resolve(value)},error=>{window.clearTimeout(timer);reject(error)});});
}
async function readyWorker(){
 await withTimeout(navigator.serviceWorker.register("/sw.js",{updateViaCache:"none"}),12000,"No se pudo preparar el navegador para recibir notificaciones. Recarga KREYVI e inténtalo de nuevo.");
 return withTimeout(navigator.serviceWorker.ready,15000,"El navegador no ha activado el servicio de notificaciones. Recarga la página y vuelve a probar.");
}
function sendTest(sub:PushSubscription){
 return postPush("/api/local/push/test",{endpoint:sub.endpoint});
}

export function PushPreferences({showBusinesses=true}:{showBusinesses?:boolean}={}){
 const [config,setConfig]=useState<Config>({enabled:false,publicKey:""});
 const [items,setItems]=useState<Preference[]>([]);
 const [supported,setSupported]=useState(false),[deviceActive,setDeviceActive]=useState(false);
 const [loading,setLoading]=useState(true),[busy,setBusy]=useState(false);
 const [error,setError]=useState(""),[notice,setNotice]=useState("");
 const testTag=useRef(""),receipts=useRef(new Set<string>());
 useEffect(()=>{
  if(!("serviceWorker" in navigator))return;
  const received=(event:MessageEvent)=>{if(event.data?.type!=="KREYVI_PUSH_TEST_RECEIVED"||typeof event.data.tag!=="string"||!event.data.tag.startsWith("loyally-test-"))return;const tag=event.data.tag;if(receipts.current.size>=30)receipts.current.clear();receipts.current.add(tag);if(testTag.current===tag)setNotice("Prueba recibida por este navegador. Si no ves el aviso, revisa las notificaciones del sistema y el modo No molestar.");};
  navigator.serviceWorker.addEventListener("message",received);
  return()=>navigator.serviceWorker.removeEventListener("message",received);
 },[]);
 useEffect(()=>{
  let mounted=true;
  async function load(){
   try{
    const [c,p]=await Promise.all([
     jsonRequest("/api/local/push/config"),
     jsonRequest("/api/local/push/preferences")
    ]);
    if(!mounted)return;
    setConfig({enabled:!!c.enabled,publicKey:String(c.publicKey||"")});
    setItems((p.businesses||[]) as Preference[]);
    const isSupported=window.isSecureContext&&"serviceWorker" in navigator
     &&"PushManager" in window&&"Notification" in window;
    setSupported(isSupported);
    if(isSupported){
     const reg=await navigator.serviceWorker.getRegistration();
     const sub=reg?await reg.pushManager.getSubscription():null;
     if(sub&&Notification.permission==="granted"&&c.enabled){
      // Volver a vincular el móvil a la cuenta activa sin pedir permisos nuevos.
      await register(sub);
     }
     if(mounted)setDeviceActive(!!sub&&Notification.permission==="granted");
    }
   }catch(e){if(mounted)setError((e as Error).message);}
   finally{if(mounted)setLoading(false);}
  }
  void load();
  return()=>{mounted=false;};
 },[]);
 async function testNotification(){
  setBusy(true);setError("");setNotice("");testTag.current="";receipts.current.clear();
  try{
   if(!config.enabled||!config.publicKey)throw new Error("Las notificaciones no están disponibles en este momento.");
   if(!supported)throw new Error("Este navegador no admite notificaciones push. Usa un navegador compatible; en iPhone, abre KREYVI desde el icono de inicio.");
   if(Notification.permission==="denied")throw new Error("Las notificaciones están bloqueadas. Permite las notificaciones de KREYVI en los permisos de este sitio y en los ajustes del sistema.");
   // El permiso inicial solo puede solicitarse al pulsar el botón.
   if(Notification.permission!=="granted"){
    const permission=await Notification.requestPermission();
    if(permission!=="granted")throw new Error("Necesitas permitir las notificaciones en este navegador para recibir avisos.");
   }
   const reg=await readyWorker();
   let sub=await withTimeout(ensureSubscription(reg,config.publicKey),20000,"No se pudo activar la suscripción push. Comprueba la conexión y los permisos del navegador.");
   setDeviceActive(true);
   let result;
   try{
    result=await sendTest(sub);
   }catch(e){
    // Un endpoint rechazado (409) puede recuperarse sin mostrar un botón de reparación.
    if(!(e instanceof PushRequestError)||![404,409,410].includes(e.status))throw e;
    sub=await withTimeout(ensureSubscription(reg,config.publicKey,true),20000,"No se pudo renovar la suscripción push de este dispositivo.");
    result=await sendTest(sub);
   }
   testTag.current=typeof result.testTag==="string"?result.testTag:"";
   setNotice(testTag.current&&receipts.current.has(testTag.current)?"Prueba recibida por este navegador. Si no ves el aviso, revisa las notificaciones del sistema y el modo No molestar.":"El proveedor ha aceptado el envío de prueba. Si no aparece, comprueba los permisos del navegador, las notificaciones del sistema y el modo No molestar.");
   showActionToast("Prueba enviada al proveedor.");
  }catch(e){
   if(typeof Notification!=="undefined"&&Notification.permission!=="granted")setDeviceActive(false);
   setError((e as Error).message);
  }finally{setBusy(false);}
 }
 async function toggle(item:Preference){
  setBusy(true);setError("");setNotice("");
  try{
   const opted_in=!item.opted_in;
   await postPush("/api/local/push/preferences",{action:"consent",business_id:item.business_id,opted_in});
   setItems(prev=>prev.map(p=>p.business_id===item.business_id?{...p,opted_in}:p));
   showActionToast("Preferencia de "+item.business_name+" guardada.");
   setNotice(opted_in?"Promociones activadas para "+item.business_name+".":"Promociones desactivadas para "+item.business_name+".");
  }catch(e){setError((e as Error).message);}
  finally{setBusy(false);}
 }
 return <section className="panel-card" style={{marginTop:22}}>
  <div className="panel-icon"><Bell size={22}/></div>
  <h2>Probar notificaciones</h2>
  <p className="muted">La prueba se envía únicamente al dispositivo y navegador que estás utilizando.</p>

  {loading?<p className="muted">Comprobando notificaciones...</p>:<>
   {!config.enabled&&<div className="info-callout"><ShieldCheck size={18}/>Las notificaciones no están disponibles en este momento.</div>}
   {config.enabled&&!supported&&<div className="info-callout"><BellOff size={18}/>Necesitas un navegador compatible. En iPhone, instala KREYVI en la pantalla de inicio y ábrela desde su icono (iOS 16.4 o posterior).</div>}
   {config.enabled&&supported&&<div className="campaign-compose-actions" style={{marginBottom:14}}>
    <button className="button button-dark button-sm" type="button" disabled={busy}
     onClick={testNotification}><Bell size={16}/>{busy?"Enviando...":"Enviar prueba"}</button>
    {deviceActive&&<span className="muted" role="status">Notificaciones permitidas en este dispositivo</span>}
   </div>}
   {showBusinesses&&items.length>0&&<div className="form-stack">
    {items.map(item=><div key={item.business_id} className="check-control">
     <input type="checkbox" id={"push-consent-"+item.business_id} checked={item.opted_in}
      disabled={busy||!config.enabled} onChange={()=>toggle(item)}/>
     <label htmlFor={"push-consent-"+item.business_id}><strong>{item.business_name}</strong><small>{item.opted_in?"Has aceptado sus notificaciones comerciales.":"No recibirás campañas push de este negocio."}</small></label>
    </div>)}
   </div>}
   {showBusinesses&&!items.length&&<p className="muted">Cuando guardes una tarjeta, podrás elegir qué negocios pueden enviarte avisos.</p>}
  </>}
  {error&&<div className="alert error" role="alert">{error}</div>}
  {notice&&<div className="alert success" role="status"><CheckCircle2 size={17}/>{notice}</div>}
 </section>;
}
