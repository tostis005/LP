"use client";
import {useEffect,useState} from "react";
import {Gift,Lock,CheckCircle2} from "lucide-react";
import {db} from "@/lib/supabase";
import {PrizeQr} from "@/components/ScanCodeDialog";
type Choice={id:string;label:string;points_cost:number|null;tiered:boolean;image_url:string|null};
type Voucher={token:string;reward_label:string};
export function PointRewardTiers({businessId,membershipId,balance,rate,currency,onSelected,onMode}:{businessId:string;membershipId:string;balance:number;rate:number;currency:string;onSelected:(v:Voucher)=>void;onMode:(tiered:boolean)=>void}){
 const [options,setOptions]=useState<Choice[]>([]),[error,setError]=useState(""),[busy,setBusy]=useState(false),[selected,setSelected]=useState<Voucher|null>(null);
 useEffect(()=>{let live=true;db().rpc("reward_catalog_choices",{p_business:businessId}).then(({data,error})=>{if(!live)return;if(error)setError(error.message);else {const rows=(data||[]) as Choice[];setOptions(rows);onMode(rows.some(o=>o.tiered))}});return()=>{live=false};},[businessId,balance,onMode]);
 useEffect(()=>{setSelected(null)},[balance,membershipId]);
 useEffect(()=>{if(!selected)return;const timer=window.setTimeout(()=>setSelected(null),5*60*1000);return()=>clearTimeout(timer)},[selected]);
 const tiered=options.some(o=>o.tiered);
 const tiers=Array.from(new Set(options.flatMap(o=>o.points_cost==null?[]:[o.points_cost]))).sort((a,b)=>a-b);
 const next=tiers.find(t=>t>balance);
 async function choose(option:Choice){
  if(busy||option.points_cost==null||balance<option.points_cost)return;
  if(!window.confirm("¿Elegir "+option.label+" por "+option.points_cost+" puntos? Se descontarán al confirmar en caja."))return;
  setBusy(true);setError("");
  try{const result=await db().rpc("customer_select_point_reward",{p_membership:membershipId,p_reward:option.id});if(result.error)throw result.error;const v=result.data as Voucher;setSelected(v);onSelected(v)}
  catch(e){setError((e as Error).message||"No se pudo preparar el premio.")}finally{setBusy(false)}
 }
 return <section className="customer-card-accordion" style={{padding:16}}><h3><Gift size={20}/> Premios por puntos</h3><p>Acumula {rate} {rate===1?"punto":"puntos"} por cada {currency} de compra.</p>
 <strong style={{fontSize:26}}>{balance.toLocaleString("es-MX")} puntos</strong>
 {next!=null&&<p>Te faltan {(next-balance).toLocaleString("es-MX")} puntos para el siguiente nivel.</p>}
 {tiers.map(t=><section key={t} style={{marginTop:16}}><h4 style={{display:"flex",alignItems:"center",gap:8}}>{balance>=t?<CheckCircle2 size={19}/>:<Lock size={17}/>} {t.toLocaleString("es-MX")} puntos</h4><div className="reward-choice-grid">{options.filter(o=>o.points_cost===t).map(o=><button key={o.id} type="button" className="reward-choice" onClick={()=>void choose(o)} disabled={busy||balance<t||!tiered}><span>{o.image_url&&<img src={o.image_url} alt="" loading="lazy" style={{width:"100%",height:86,objectFit:"contain",borderRadius:8}}/>}</span><strong>{o.label}</strong><small>{balance>=t?(tiered?"Elegir premio":"Disponible en caja"):"Te faltan "+(t-balance).toLocaleString("es-MX")+" puntos"}</small></button>)}</div></section>)}
 {error&&<p role="alert" className="alert error">{error}</p>}
 {selected&&<div><p>Presenta el QR en caja antes de cinco minutos. No se descuentan puntos hasta confirmar el canje.</p><PrizeQr value={window.location.origin+"/p/"+selected.token} title={selected.reward_label}/></div>}
 </section>
}
