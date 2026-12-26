"use client";
import {useEffect,useRef,useState} from "react";
import {CheckCircle2,Gift,Lock,QrCode} from "lucide-react";
import {QRCodeSVG} from "qrcode.react";
import {db} from "@/lib/supabase";
import {retryArturosOfficialPhoto} from "@/lib/asset-images";
import {ScanCodeDialog} from "@/components/ScanCodeDialog";
import {programPromise,type PublicProgram} from "@/lib/program-presentation";

type Choice={id:string;label:string;points_cost:number|null;tiered:boolean;image_url:string|null};
export type PointVoucher={token:string;reward_label:string;point_expires_at?:string|null};
const format=(value:number)=>value.toLocaleString("es-MX");
const tierValues=(options:Choice[])=>Array.from(new Set(options.flatMap(o=>o.points_cost==null?[]:[o.points_cost]))).sort((a,b)=>a-b);
function PointRewardGrid({options,balance=0,preview=false,onChoose,busy=false,requested=null,error=""}:{options:Choice[];balance?:number;preview?:boolean;onChoose?:(option:Choice)=>Promise<void>;busy?:boolean;requested?:string|null;error?:string}){
 const tiers=tierValues(options),tiered=options.some(o=>o.tiered);
 return <>{tiers.map(t=>{
   const unlocked=!preview&&balance>=t;
   return <section key={t} className={"point-rewards-tier"+(!unlocked?" is-locked":"")}>
    <div className="point-rewards-tier-heading"><h4>{unlocked?<CheckCircle2 size={18}/>:<Lock size={16}/>} {format(t)} puntos</h4><small>{unlocked?"Disponible":preview?"Bloqueado":"Faltan "+format(t-balance)+" pts"}</small></div>
    <div className="point-rewards-grid">{options.filter(o=>o.points_cost===t).map(o=><div className="point-rewards-item" key={o.id}>
     <button type="button" className={"point-rewards-choice"+(!unlocked?" is-locked":"")} onClick={onChoose?()=>void onChoose(o):undefined} disabled={preview||busy||!unlocked||!tiered} aria-label={unlocked?(tiered?"Canjear ":"")+o.label+" por "+format(t)+" puntos":"Premio bloqueado: "+o.label+" por "+format(t)+" puntos."+(preview?" Añade o abre tu tarjeta para canjearlo.":" Faltan "+format(t-balance)+" puntos.")}>
      <span className="point-rewards-photo">{o.image_url?<img src={o.image_url} alt="" loading="lazy" decoding="async" referrerPolicy="no-referrer" onError={e=>{retryArturosOfficialPhoto(e.currentTarget,o.image_url)}}/>:<Gift size={30}/>} {!unlocked&&<span className="point-rewards-lock" aria-hidden="true"><Lock size={19} strokeWidth={2.25}/></span>}</span>
      <strong>{o.label}</strong>
      {unlocked&&<span className="point-rewards-action">{busy&&requested===o.id?"Preparando QR…":tiered?"Canjear":"Disponible en caja"}</span>}
     </button>
     {error&&requested===o.id&&<p className="alert error" role="alert">{error}</p>}
    </div>)}</div>
   </section>
  })}</>
}
 
/** The public card uses the same catalogue layout but never requests a voucher. */
export function PublicPointRewardTiers({slug,program,hasCard=false}:{slug:string;program:PublicProgram;hasCard?:boolean}){
 const [options,setOptions]=useState<Choice[]>([]),[loading,setLoading]=useState(true),[error,setError]=useState("");
 useEffect(()=>{
  let live=true;setOptions([]);setLoading(true);setError("");
  db().rpc("public_point_reward_choices",{p_slug:slug}).then(({data,error})=>{
   if(!live)return;
   if(error)setError("No se pudieron cargar los premios. Inténtalo de nuevo más tarde.");
   else setOptions((data||[]) as Choice[]);
   setLoading(false);
  }).catch(()=>{if(live){setError("No se pudieron cargar los premios. Inténtalo de nuevo más tarde.");setLoading(false)}});
  return()=>{live=false};
 },[slug]);
 return <section className="customer-card-accordion point-rewards" aria-label="Premios por puntos">
  <header className="point-rewards-header"><span className="panel-icon"><Gift size={20}/></span><h3>Premios por puntos</h3></header>
  {loading?<p role="status" className="point-rewards-note">Cargando premios…</p>:error?<p role="alert" className="point-rewards-note">{error}</p>:options.length>0?<>
   <p className="point-rewards-note">{hasCard?"Abre tu tarjeta para consultar tu saldo y canjear los premios.":"Añade la tarjeta y acumula puntos para desbloquear estos premios."}</p>
   <PointRewardGrid options={options} preview/>
  </>:<p className="point-rewards-note">{programPromise(program)}</p>}
 </section>
}


export function PointRewardTiers({businessId,membershipId,balance,rate,currency,voucher,origin,onSelected,onMode}:{businessId:string;membershipId:string;balance:number;rate:number;currency:string;voucher:PointVoucher|null;origin:string;onSelected:(v:PointVoucher)=>void;onMode:(tiered:boolean)=>void}){
 const [options,setOptions]=useState<Choice[]>([]);
 const [loading,setLoading]=useState(true),[catalogError,setCatalogError]=useState("");
 const [error,setError]=useState(""),[requested,setRequested]=useState<string|null>(null);
 const [busy,setBusy]=useState(false),[expanded,setExpanded]=useState<string|null>(null);
 const [now,setNow]=useState(()=>Date.now());
 const activeButton=useRef<HTMLButtonElement>(null);
 useEffect(()=>{
  let live=true;
  db().rpc("reward_catalog_choices",{p_business:businessId}).then(({data,error})=>{
   if(!live)return;
   if(error)setCatalogError(error.message);
   else {const rows=(data||[]) as Choice[];setOptions(rows);setCatalogError("");onMode(rows.some(o=>o.tiered))}
   setLoading(false);
  }).catch(()=>{if(live){setCatalogError("No se pudieron cargar los premios.");setLoading(false)}});
  return()=>{live=false};
 },[businessId,balance,onMode]);

 const expires=voucher?.point_expires_at?Date.parse(voucher.point_expires_at):0;
 const remaining=Math.max(0,Math.ceil((expires-now)/1000));
 const active=voucher&&remaining>0?voucher:null;
 useEffect(()=>{
  if(!voucher?.point_expires_at)return;
  const tick=()=>setNow(Date.now());
  tick();const timer=window.setInterval(tick,1000);
  return()=>clearInterval(timer);
 },[voucher?.token,voucher?.point_expires_at]);
 useEffect(()=>{if(expanded&&(!active||active.token!==expanded))setExpanded(null)},[active,expanded]);

 const tiered=options.some(o=>o.tiered);
 const tiers=tierValues(options);
 const next=tiers.find(t=>t>balance);
 const previous=tiers.filter(t=>t<=balance).at(-1)??0;
 const progress=next==null?100:Math.max(0,Math.min(100,(balance-previous)/(next-previous)*100));
 const rateNumber=Number(rate);
 const timeLabel=Math.floor(remaining/60)+":"+String(remaining%60).padStart(2,"0");

 function closeQr(){
  setExpanded(null);
  // The fullscreen dialog restores its old focus on unmount. Move focus to
  // the persistent QR action afterwards, so the reward stays easy to find.
  window.requestAnimationFrame(()=>{activeButton.current?.focus({preventScroll:true});activeButton.current?.scrollIntoView({block:"center"})});
 }
 async function choose(option:Choice){
  if(busy||option.points_cost==null||balance<option.points_cost)return;
  if(!window.confirm("¿Canjear "+option.label+" por "+format(option.points_cost)+" puntos? Se descontarán al confirmar en caja."))return;
  setBusy(true);setRequested(option.id);setError("");
  const started=Date.now();
  try{
   const result=await db().rpc("customer_select_point_reward",{p_membership:membershipId,p_reward:option.id});
   if(result.error)throw result.error;
   const v=result.data as PointVoucher;
   if(!v?.token)throw new Error("No se pudo generar el QR.");
   // The server creates the voucher for five minutes. Use a conservative
   // initial deadline; the card's regular refresh supplies its exact expiry.
   onSelected({...v,point_expires_at:v.point_expires_at||new Date(started+5*60*1000).toISOString()});
   setNow(Date.now());setExpanded(v.token);
  }catch(e){setError((e as Error).message||"No se pudo preparar el premio. Inténtalo de nuevo.")}
  finally{setBusy(false)}
 }

 return <section className="customer-card-accordion point-rewards" aria-label="Premios por puntos">
  <header className="point-rewards-header"><span className="panel-icon"><Gift size={20}/></span><h3>Premios por puntos</h3></header>
  {active&&<div className="point-rewards-active">
   <div className="point-rewards-active-heading"><CheckCircle2 size={20}/><strong>Tu premio está listo</strong><span className="point-rewards-time" aria-label="Tiempo restante">{timeLabel}</span></div>
   <strong className="point-rewards-active-name">{active.reward_label}</strong>
   <p>Presenta el QR en caja para confirmar el canje.</p>
   <button ref={activeButton} type="button" className="button button-full point-rewards-qr-button" onClick={()=>setExpanded(active.token)}><QrCode size={20}/> Mostrar QR del premio</button>
  </div>}
  {!active&&expires>0&&remaining===0&&<p className="point-rewards-note" role="status">El QR ha caducado. Puedes volver a elegir un premio.</p>}
  <div className="point-rewards-balance">
   <span>Puntos disponibles</span><strong>{format(balance)} <small>pts</small></strong>
   <p>Ganas {format(rateNumber)} {rateNumber===1?"punto":"puntos"} por cada {currency==="MXN"?"peso":currency} de compra.</p>
   {tiers.length>0&&<><div className="point-rewards-progress" role="progressbar" aria-label="Progreso al siguiente grupo de premios" aria-valuenow={Math.round(progress)} aria-valuemin={0} aria-valuemax={100}><span style={{width:progress+"%"}}/></div><p>{next!=null?<>Te faltan <b>{format(next-balance)} puntos</b> para el siguiente grupo de premios.</>:"¡Tienes acceso a todos los grupos de premios!"}</p></>}
  </div>
  {loading&&<p role="status" className="point-rewards-note">Cargando premios…</p>}
  {catalogError&&<p role="alert" className="alert error">{catalogError}</p>}
  {tiered&&<p className="point-rewards-note">Elige tu premio. Los puntos solo se descuentan cuando se confirma el canje en caja.</p>}
  <PointRewardGrid options={options} balance={balance} onChoose={choose} busy={busy} requested={requested} error={error}/>
  {active&&expanded===active.token&&<ScanCodeDialog title={active.reward_label} heading="TU PREMIO" live onClose={closeQr} extra={<div className="point-rewards-dialog-extra"><span className="point-rewards-time">Válido durante {timeLabel}</span></div>} help="Muestra este QR en caja. Tus puntos se descontarán únicamente cuando se confirme el canje.">
   <QRCodeSVG value={origin+"/p/"+active.token} size={480} level="M" marginSize={4}/>
  </ScanCodeDialog>}
 </section>
}
