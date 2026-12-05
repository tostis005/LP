"use client";
import {useCallback,useEffect,useRef,useState} from "react";
import Link from "next/link";
import {ChevronRight,Gift,QrCode,ArrowLeft,RefreshCw} from "lucide-react";
import {QRCodeSVG} from "qrcode.react";
import {CampaignArt} from "./CampaignTypePicker";
import {GameDialog,GameLaunchButton} from "./GameExperience";
import {ScanCodeDialog} from "./ScanCodeDialog";
import {isGameKind,type GameResult} from "@/lib/game-preview";
import {growth} from "@/lib/client/growth";
import {emptyRewards,loadRewards,prizeAvailable,prizeQr,type RewardsWallet as Wallet,type WalletPrize,type WalletExperience} from "@/lib/client/rewards-wallet";
import "./rewards-wallet.css";
export function useRewards(user:string,interval=15000){
 const [data,setData]=useState<Wallet>(emptyRewards),[loading,setLoading]=useState(true),[error,setError]=useState("");
 const active=useRef(false),version=useRef(0);
 const refresh=useCallback(async()=>{if(!active.current||document.visibilityState==="hidden")return;const request=++version.current;if(!navigator.onLine){setError("Conéctate a internet para actualizar y canjear tus premios.");setLoading(false);return;}try{const v=await loadRewards();if(active.current&&request===version.current){setData(v);setError("");}}catch{if(active.current&&request===version.current)setError("No hemos podido actualizar tus premios. Inténtalo de nuevo.");}finally{if(active.current&&request===version.current)setLoading(false);}},[user]);
 useEffect(()=>{active.current=true;setData(emptyRewards);setLoading(true);setError("");void refresh();const t=window.setInterval(refresh,interval);window.addEventListener("focus",refresh);window.addEventListener("online",refresh);window.addEventListener("offline",refresh);document.addEventListener("visibilitychange",refresh);return()=>{active.current=false;version.current++;clearInterval(t);window.removeEventListener("focus",refresh);window.removeEventListener("online",refresh);window.removeEventListener("offline",refresh);document.removeEventListener("visibilitychange",refresh)}},[refresh,interval]);
 return {data,loading,error,refresh};
}
export function RewardsShortcut({data,loading,error}:Pick<ReturnType<typeof useRewards>,"data"|"loading"|"error">){
 const count=data.prizes.filter(p=>prizeAvailable(p)).length,games=data.experiences.filter(e=>isGameKind(e.kind)).length;
 if(loading||error||(!count&&!games))return null;
 const summary=[count>0?count+" "+(count===1?"premio":"premios"):"",games>0?games+" "+(games===1?"juego":"juegos"):""].filter(Boolean).join(" · ");
 return <Link className="rewards-shortcut" href="/app/premios"><Gift size={17}/><span><strong>Mis premios</strong><small>{summary}</small></span><ChevronRight size={15}/></Link>;
}
function expiry(p:WalletPrize){if(!p.expires_at)return "Sin fecha de caducidad";const days=Math.ceil((new Date(p.expires_at).getTime()-Date.now())/86400000);return days<=0?"Caducado":days===1?"Vence en menos de 24 horas":"Vence en "+days+" días";}
function date(value:string|null){return value?new Date(value).toLocaleDateString("es-ES",{day:"numeric",month:"short",year:"numeric"}):"";}
export function RewardsWallet({user}:{user:string}){
 const {data,loading,error,refresh}=useRewards(user);
 const [history,setHistory]=useState(false),[selected,setSelected]=useState<string|null>(null),[playing,setPlaying]=useState<WalletExperience|null>(null),[busy,setBusy]=useState(false),[notice,setNotice]=useState(""),[actionError,setActionError]=useState("");
 const gate=useRef(false),deepLink=useRef(false);
 const available=data.prizes.filter(p=>prizeAvailable(p)),past=data.prizes.filter(p=>!prizeAvailable(p)).sort((a,b)=>String(b.redeemed_at||b.expires_at||b.issued_at).localeCompare(String(a.redeemed_at||a.expires_at||a.issued_at)));
 const selectedPrize=available.find(p=>p.id===selected);
 useEffect(()=>{if(loading||error||deepLink.current)return;deepLink.current=true;const id=new URLSearchParams(location.search).get("premio");if(id&&available.some(p=>p.id===id))setSelected(id);else if(id&&past.some(p=>p.id===id))setHistory(true);},[loading,error,data]);
 useEffect(()=>{if(selected&&!selectedPrize)setSelected(null)},[selected,selectedPrize]);
 async function claim(c:WalletExperience):Promise<GameResult>{
  if(gate.current)throw Error("Ya hay una operación en curso.");gate.current=true;setBusy(true);setActionError("");
  try{const entry=await growth<GameResult>({scope:"customer",membership:c.membership,action:"claim",campaign:c.id});
   if(entry.won)setNotice(entry.bonus_transaction_id?"Premio añadido a tu tarjeta.":"¡Has ganado "+(entry.prize_label||c.prize)+"!");
   await refresh();return entry;
  }catch(e){setActionError((e as Error).message);throw e;}finally{gate.current=false;setBusy(false)}
 }
 function card(p:WalletPrize){const active=prizeAvailable(p);return <article className="rewards-item" key={p.source+":"+p.id}><div className="rewards-item-top"><CampaignArt kind="coupon"/><div><small>{p.business}</small><strong>{p.label}</strong><span>{active?expiry(p):p.status==="redeemed"?"Canjeado · "+date(p.redeemed_at):"Caducado · "+date(p.expires_at)}</span>{active&&p.expires_at&&<small>Hasta {date(p.expires_at)}</small>}</div></div>{active&&<button type="button" className="button button-outline" disabled={!!error} onClick={()=>setSelected(p.id)}><QrCode size={17}/> Mostrar QR</button>}</article>}
 return <main className="rewards-wallet"><header className="rewards-heading"><Link href="/app" className="text-link"><ArrowLeft size={17}/> Mis tarjetas</Link><button className="button button-outline button-sm" type="button" onClick={()=>void refresh()} aria-label="Actualizar premios"><RefreshCw size={16}/></button></header>
 <div className="rewards-tabs" role="group" aria-label="Vista de premios"><button type="button" aria-pressed={!history} onClick={()=>setHistory(false)}>Disponibles ({available.length})</button><button type="button" aria-pressed={history} onClick={()=>setHistory(true)}>Historial ({past.length})</button></div>
 {error&&<p role="alert" className="alert error">{error}</p>}{actionError&&<p role="alert" className="alert error">{actionError}</p>}{notice&&<p role="status" className="customer-display-notice">{notice}</p>}
 {loading&&!error?<p role="status">Cargando tus premios…</p>:history?<section><h2>Canjeados y caducados</h2>{past.length?past.map(card):<p className="muted">Aún no tienes premios en el historial.</p>}</section>:<>
 <section><h2>Premios disponibles</h2>{available.length?available.map(card):<p className="muted">Todavía no tienes premios disponibles. Tus próximos regalos aparecerán aquí.</p>}</section>
 {data.experiences.length>0&&<section><h2>Experiencias disponibles</h2>{data.experiences.map(c=><article className="rewards-item" key={c.membership+":"+c.id}><div className="rewards-experience-label"><small>{c.business}</small><strong>{c.title}</strong></div>{isGameKind(c.kind)?<GameLaunchButton kind={c.kind} disabled={busy||!!error} onOpen={()=>{setNotice("");setPlaying(c)}}/>:<button className="button button-dark" type="button" disabled={busy||!!error} onClick={()=>void claim(c).catch(()=>{})}><Gift size={17}/> Conseguir premio</button>}</article>)}</section>}
 </>}
 {selectedPrize&&!error&&<ScanCodeDialog title={selectedPrize.business+" · "+selectedPrize.label} heading="TU PREMIO" onClose={()=>setSelected(null)}><QRCodeSVG value={prizeQr(selectedPrize)} size={480} level="M" marginSize={4}/></ScanCodeDialog>}
 {playing&&isGameKind(playing.kind)&&<GameDialog config={{kind:playing.kind,title:playing.title,options:playing.prize_options||[],chance:playing.win_percent,prize:playing.prize}} claim={()=>claim(playing)} onClose={()=>{setPlaying(null);void refresh()}}/>}
 </main>;
}
