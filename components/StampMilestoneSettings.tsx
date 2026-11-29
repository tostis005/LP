"use client";
import {useCallback,useEffect,useState} from "react";
import {StampActionSettings} from "./StampActionSettings";
import {Gift} from "lucide-react";
import {attachedKinds} from "./CampaignTypePicker";
import {ExperienceConfigurator,initialGamePrize,type ExperienceSettings,type IncentiveOption} from "./CampaignIncentiveEditor";
import {availableMilestonePositions} from "@/lib/milestones";
import {StampGrid} from "@/components/StampMarks";
import {db} from "@/lib/supabase";
import {RewardCatalog,type RewardOption} from "@/components/RewardCatalog";
type ExperienceKind="coupon"|"wheel"|"scratch"|"surprise";
type Row={id:string;position:number;cycle_size:number;label:string;active:boolean;kind?:ExperienceKind;prize_options?:IncentiveOption[];cap?:number;validity_days?:number;awarded?:number;game_campaign_id?:string|null;game_title?:string|null};
export function StampMilestoneSettings({businessId,total,currency,onChanged}:{businessId:string;total:number;currency:string;onChanged?:(rules:Row[])=>void}){
 const [options,setOptions]=useState<RewardOption[]>([]);
 const [kind,setKind]=useState<ExperienceKind>("coupon"),[prizes,setPrizes]=useState<IncentiveOption[]>([initialGamePrize()]),[validity,setValidity]=useState(7),[cap,setCap]=useState(100),[title,setTitle]=useState("");
 const experience:ExperienceSettings={kind,title,prize:"",bonus_kind:"coupon",bonus_units:0,prize_options:prizes,cap,validity_days:validity};
 function updateExperience(v:Partial<ExperienceSettings>){if(v.kind&&attachedKinds.some(k=>k===v.kind)){setKind(v.kind as ExperienceKind);setPositions([])}if(v.title!==undefined)setTitle(v.title);if(v.prize_options!==undefined)setPrizes(v.prize_options);if(v.cap!==undefined)setCap(v.cap);if(v.validity_days!==undefined)setValidity(v.validity_days)}
 const totalChance=prizes.reduce((n,p)=>n+p.chance,0);
 const [rows,setRows]=useState<Row[]>([]),[positions,setPositions]=useState<number[]>([]),[reward,setReward]=useState(""),[enabled,setEnabled]=useState(false),[busy,setBusy]=useState(false),[message,setMessage]=useState("");
 const reload=useCallback(async()=>{const [r,catalog]=await Promise.all([db().rpc("manager_stamp_milestones",{p_business:businessId}),db().from("milestone_reward_options").select("*").eq("business_id",businessId).order("position",{ascending:true})]);if(catalog.error)setMessage(catalog.error.message);else setOptions(catalog.data||[]);if(r.error)setMessage(r.error.message);else{setRows(r.data||[]);onChanged?.((r.data||[]).filter((x:Row)=>x.active));if((r.data||[]).some((x:Row)=>x.active))setEnabled(true)}},[businessId,onChanged]);
 useEffect(()=>{void reload()},[reload]);
 const freePositions=availableMilestonePositions(total,rows,kind!=="coupon");
 const selected=positions.filter(p=>freePositions.includes(p));
 const activeRules=rows.filter(r=>r.active).map(r=>({position:r.position,label:r.label,kind:r.kind}));
 const groups=new Map<string,Row[]>();
 for(const r of rows.filter(r=>r.active)){const key=r.game_campaign_id||r.id;groups.set(key,[...(groups.get(key)||[]),r]);}
 async function add(e:React.FormEvent){
  e.preventDefault();if(!selected.length||selected.length!==positions.length){setMessage("Selecciona sellos libres.");return;}
  setBusy(true);setMessage("");
  try{
   const r=kind==="coupon"?await db().rpc("manager_add_stamp_gifts",{p_business:businessId,p_positions:JSON.stringify(selected),p_reward:reward}):await db().rpc("manager_add_stamp_game",{p_business:businessId,p_positions:JSON.stringify(selected),p_config:JSON.stringify({kind,title,prize_options:prizes,cap,validity_days:validity})});
   if(r.error){setMessage(r.error.message);await reload();return;}
   setPositions([]);setReward("");setTitle("");setPrizes([initialGamePrize()]);await reload();
  }catch(e){setMessage((e as Error).message)}finally{setBusy(false)}
 }
 async function disable(r:Row){if(!confirm("¿Desactivar esta experiencia para futuros ciclos? Los juegos y premios ya desbloqueados se conservan."))return;setBusy(true);setMessage("");try{const res=r.game_campaign_id?await db().rpc("manager_disable_stamp_game",{p_campaign:r.game_campaign_id}):await db().rpc("manager_disable_stamp_milestone",{p_rule:r.id});if(res.error)setMessage(res.error.message);else await reload()}catch(e){setMessage((e as Error).message)}finally{setBusy(false)}}
 return <><RewardCatalog businessId={businessId} options={options} currency={currency} intermediate onSaved={reload}/><section className="panel-card" style={{marginTop:22}}><h2><Gift size={20}/> Experiencias por sello</h2>
 <p className="muted">Configura una experiencia una sola vez y asígnala a uno, varios o todos los sellos. Cada sello admite una sola experiencia; las unidades de un juego se comparten entre todas sus posiciones, clientes y ciclos. El premio final garantizado se mantiene.</p>
 {total>=2&&total<=30&&<div className="milestone-settings-preview"><StampGrid total={total} earned={0} milestones={activeRules}/><small>Así se indican las experiencias en la tarjeta.</small></div>}
 <div className="form-stack">{Array.from(groups.entries()).map(([key,group])=>{const r=group[0];return <div key={key} className="activity-row"><div><strong>{r.game_title||r.label}</strong><small>Sellos {group.map(x=>x.position).sort((a,b)=>a-b).join(", ")} · Cada ciclo{r.game_campaign_id?" · "+(r.awarded||0)+" de "+r.cap+" premios emitidos":""}</small>{r.prize_options?.map((p,i)=><small key={i}>{p.label} · {p.chance}% · {p.stock} unidades</small>)}</div><button disabled={busy} className="button button-outline" onClick={()=>void disable(r)}>Desactivar</button></div>})}
 {!enabled?<button type="button" className="button button-outline" disabled={total<2||total>30} onClick={()=>setEnabled(true)}>Configurar experiencias</button>:<form className="form-stack" onSubmit={add}>
 <ExperienceConfigurator value={experience} onChange={updateExperience} kinds={attachedKinds} programType="stamps" disabled={busy} showTitle={kind!=="coupon"} directFields={kind==="coupon"?<><label>Regalo intermedio<select required value={reward} onChange={e=>setReward(e.target.value)}><option value="">Selecciona regalo</option>{options.filter(o=>o.active).map(o=><option key={o.id} value={o.id}>{o.label}</option>)}</select></label>
 {!options.some(o=>o.active)&&<p>Crea primero un regalo activo en el catálogo de regalos intermedios.</p>}</>:undefined}>
 <fieldset className="growth-prize-editor" disabled={busy}><legend>¿En qué sellos se desbloquea?</legend>
 <button type="button" className="button button-outline" disabled={!freePositions.length} onClick={()=>setPositions(selected.length===freePositions.length?[]:freePositions)}>{freePositions.length&&selected.length===freePositions.length?"Quitar selección":freePositions.length===(kind==="coupon"?total-1:total)?"Todos los sellos":"Todos los sellos libres"}</button>
 <div style={{display:"flex",flexWrap:"wrap",gap:10}}>{Array.from({length:Math.max(0,Math.min(30,total))},(_,i)=>i+1).map(p=>{const used=rows.find(r=>r.active&&r.position===p);return <label key={p} style={{display:"flex",gap:5,alignItems:"center",flexDirection:"row"}} title={used?.label||(!freePositions.includes(p)?"Reservado al premio final":undefined)}><input type="checkbox" checked={selected.includes(p)} disabled={!freePositions.includes(p)} onChange={e=>setPositions(old=>e.target.checked?[...old,p]:old.filter(n=>n!==p))}/> Sello {p}{used?" (ocupado)":""}</label>})}</div>
 <small>{selected.length} seleccionados. Un intento por sello asignado y ciclo. Los regalos directos intermedios excluyen el último sello; los juegos pueden incluirlo sin sustituir el premio final.</small></fieldset></ExperienceConfigurator>
 <button className="button button-dark" disabled={busy||!selected.length||selected.length!==positions.length||(kind==="coupon"?!reward:totalChance<1||totalChance>100)}>Añadir experiencia</button></form>}
 {enabled&&!freePositions.length&&total>=2&&total<=30&&<p>No quedan posiciones libres para esta experiencia.</p>}{total>30&&<p>Disponible en tarjetas de hasta 30 sellos.</p>}{message&&<p role="alert">{message}</p>}</div></section><StampActionSettings businessId={businessId} total={total}/></>
}
