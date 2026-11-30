"use client";
import {useCallback,useEffect,useState} from "react";
import {Gift,Plus,Check,Lock} from "lucide-react";
import {ExperienceSummary,ExperienceDialog,type ExperienceStats} from "./ExperienceManagement";
import {attachedKinds,isLinkKind} from "./CampaignTypePicker";
import {ExperienceConfigurator,initialGamePrize,defaultLinkMessage,type ExperienceSettings,type IncentiveOption} from "./CampaignIncentiveEditor";
import {availableMilestonePositions,experiencePositions,orderedExperienceGroups} from "@/lib/milestones";
import {StampMilestoneIcon} from "./StampMilestoneIcon";
import {StampGrid} from "@/components/StampMarks";
import {db} from "@/lib/supabase";
import {RewardCatalog,type RewardOption} from "@/components/RewardCatalog";
type ExperienceKind="coupon"|"wheel"|"scratch"|"surprise"|"review"|"follow";
type Row={id:string;position:number;cycle_size:number;label:string;active:boolean;kind?:ExperienceKind;prize_options?:IncentiveOption[];cap?:number;validity_days?:number;awarded?:number;game_campaign_id?:string|null;game_title?:string|null;reward_option_id?:string|null;stats?:ExperienceStats;action_url?:string;action_message?:string};
export function StampMilestoneSettings({businessId,total,currency,onChanged}:{businessId:string;total:number;currency:string;onChanged?:(rules:Row[])=>void}){
 const [options,setOptions]=useState<RewardOption[]>([]);
 const [kind,setKind]=useState<ExperienceKind>("coupon"),[prizes,setPrizes]=useState<IncentiveOption[]>([initialGamePrize()]),[validity,setValidity]=useState(7),[cap,setCap]=useState(100),[title,setTitle]=useState(""),[url,setUrl]=useState(""),[linkMessage,setLinkMessage]=useState("");
 const experience:ExperienceSettings={kind,title,prize:"",bonus_kind:"coupon",bonus_units:0,prize_options:prizes,cap,validity_days:validity,action_url:url,action_message:linkMessage};
 function updateExperience(v:Partial<ExperienceSettings>){if(v.kind&&attachedKinds.some(k=>k===v.kind)){setKind(v.kind as ExperienceKind);setPositions([])}if(v.title!==undefined)setTitle(v.title);if(v.action_url!==undefined)setUrl(v.action_url);if(v.action_message!==undefined)setLinkMessage(v.action_message);if(v.prize_options!==undefined)setPrizes(v.prize_options);if(v.cap!==undefined)setCap(v.cap);if(v.validity_days!==undefined)setValidity(v.validity_days)}
 const totalChance=prizes.reduce((n,p)=>n+p.chance,0);
 const [rows,setRows]=useState<Row[]>([]),[positions,setPositions]=useState<number[]>([]),[reward,setReward]=useState(""),[enabled,setEnabled]=useState(false),[editing,setEditing]=useState<Row|null>(null),[busy,setBusy]=useState(false),[message,setMessage]=useState("");
 const reload=useCallback(async()=>{const [r,catalog]=await Promise.all([db().rpc("manager_stamp_milestones",{p_business:businessId}),db().from("milestone_reward_options").select("*").eq("business_id",businessId).order("position",{ascending:true})]);if(catalog.error)setMessage(catalog.error.message);else setOptions(catalog.data||[]);if(r.error)setMessage(r.error.message);else{setRows(r.data||[]);onChanged?.((r.data||[]).filter((x:Row)=>x.active));}},[businessId,onChanged]);
 useEffect(()=>{void reload()},[reload]);
 const freePositions=availableMilestonePositions(total,rows.filter(r=>!editing||(editing.game_campaign_id?r.game_campaign_id!==editing.game_campaign_id:r.id!==editing.id)),kind!=="coupon");
 const selected=editing&&!editing.active?positions:positions.filter(p=>freePositions.includes(p));
 const activeRules=rows.filter(r=>r.active).map(r=>({position:r.position,label:r.label,kind:r.kind}));
 const groups=new Map<string,Row[]>();
 for(const r of rows){const key=r.game_campaign_id||r.id;groups.set(key,[...(groups.get(key)||[]),r]);}
 function reset(){setEditing(null);setEnabled(false);setKind("coupon");setPositions([]);setReward("");setTitle("");setUrl("");setLinkMessage("");setPrizes([initialGamePrize()]);setCap(100);setValidity(7);setMessage("")}
 function edit(group:Row[]){const r=group.find(x=>x.active)||group[0];setEditing(r);setEnabled(false);setKind(r.kind||"coupon");setPositions(experiencePositions(group));setTitle(r.game_title||"");setUrl(r.action_url||"");setLinkMessage(r.action_message??defaultLinkMessage(r.kind||"coupon"));setReward(r.reward_option_id||"");setPrizes(r.prize_options?.length?r.prize_options:[initialGamePrize()]);setCap(r.cap||100);setValidity(r.validity_days||7);setMessage("")}
 async function remove(r:Row){if(!confirm("¿Eliminar esta experiencia de la lista? Se conservan los premios y el historial."))return;setBusy(true);setMessage("");try{const res=r.game_campaign_id?await db().rpc("manager_edit_experience",{p_business:businessId,p_id:r.game_campaign_id,p_config:{action:"delete"}}):await db().rpc("manager_edit_stamp_gift",{p_business:businessId,p_rule:r.id,p_config:{action:"delete"}});if(res.error)throw res.error;reset();await reload()}catch(e){setMessage((e as Error).message)}finally{setBusy(false)}}
 async function add(e:React.FormEvent){
  e.preventDefault();if(!selected.length||selected.length!==positions.length){setMessage("Selecciona sellos libres.");return;}
  setBusy(true);setMessage("");
  try{
   const r=editing?(editing.game_campaign_id?await db().rpc("manager_edit_experience",{p_business:businessId,p_id:editing.game_campaign_id,p_config:{action:"edit",kind,title,positions:selected,prize_options:prizes,cap,validity_days:validity,action_url:url,action_message:linkMessage}}):await db().rpc("manager_edit_stamp_gift",{p_business:businessId,p_rule:editing.id,p_config:{action:"edit",positions:selected,reward}})):kind==="coupon"?await db().rpc("manager_add_stamp_gifts",{p_business:businessId,p_positions:JSON.stringify(selected),p_reward:reward}):await db().rpc("manager_add_stamp_game",{p_business:businessId,p_positions:JSON.stringify(selected),p_config:JSON.stringify({kind,title,prize_options:prizes,cap,validity_days:validity,action_url:url,action_message:linkMessage})});
   if(r.error){setMessage(r.error.message);await reload();return;}
   reset();await reload();
  }catch(e){setMessage((e as Error).message)}finally{setBusy(false)}
 }
 async function disable(r:Row){if(!confirm("¿Desactivar esta experiencia para futuros ciclos? Los juegos y premios ya desbloqueados se conservan."))return;setBusy(true);setMessage("");try{const res=r.game_campaign_id?await db().rpc("manager_disable_stamp_game",{p_campaign:r.game_campaign_id}):await db().rpc("manager_disable_stamp_milestone",{p_rule:r.id});if(res.error)setMessage(res.error.message);else{reset();await reload()}}catch(e){setMessage((e as Error).message)}finally{setBusy(false)}}
 const editor=<form className="form-stack" onSubmit={add}><fieldset className="experience-edit-fields" disabled={busy||!!editing&&!editing.active}>
 <ExperienceConfigurator issued={editing?.stats?.by_prize} value={experience} onChange={updateExperience} kinds={attachedKinds} programType="stamps" disabled={busy} showTitle={kind!=="coupon"} showPicker={!editing} directFields={kind==="coupon"?<><label>Regalo intermedio<select required value={reward} onChange={e=>setReward(e.target.value)}><option value="">Selecciona regalo</option>{options.filter(o=>o.active).map(o=><option key={o.id} value={o.id}>{o.label}</option>)}</select></label>
 {!options.some(o=>o.active)&&<p>Crea primero un regalo activo en el catálogo de regalos intermedios.</p>}</>:undefined}>
 <fieldset className="stamp-position-picker" disabled={busy}><legend>¿En qué sellos se desbloquea?</legend>
 <div className="stamp-position-toolbar"><strong>{selected.length} {selected.length===1?"sello seleccionado":"sellos seleccionados"}</strong>{!(editing&&kind==="coupon")&&<button type="button" className="stamp-position-select-all" disabled={!freePositions.length} onClick={()=>setPositions(selected.length===freePositions.length?[]:freePositions)}>{freePositions.length&&selected.length===freePositions.length?"Quitar selección":"Seleccionar libres"}</button>}</div>
 <div className="stamp-position-grid" role="group" aria-label="Seleccionar sellos">{Array.from({length:Math.max(0,Math.min(30,total))},(_,i)=>i+1).map(p=>{
  const checked=selected.includes(p),used=rows.find(r=>r.active&&r.position===p&&!freePositions.includes(p)),reserved=!freePositions.includes(p)&&!used,final=p===total;
  const description=used?"Ocupado: "+(used.game_title||used.label):reserved?"Reservado al premio final":checked?"Seleccionado":"Libre";
  return <button key={p} type="button" className={"stamp-position-tile"+(checked?" is-selected":"")+(used?" is-occupied":reserved?" is-reserved":"")} disabled={!freePositions.includes(p)||!!editing&&!editing.active} aria-pressed={checked} aria-label={"Sello "+p+". "+description+(final&&!reserved?". Premio final":"")} title={description} onClick={()=>setPositions(old=>checked?old.filter(n=>n!==p):editing&&kind==="coupon"?[p]:[...old,p])}>
   <span className="stamp-position-number">{p}</span><span className="stamp-position-state" aria-hidden="true">{checked?<Check size={13} strokeWidth={3}/>:used?<StampMilestoneIcon kind={used.kind||"coupon"}/>:final?<Gift size={15}/>:null}</span>
  </button>
 })}</div>
 <div className="stamp-position-legend"><span><i className="is-free"/> Libre</span><span><i className="is-selected"><Check size={10}/></i> Seleccionado</span><span><i className="is-occupied"><Lock size={10}/></i> Ocupado</span><span><Gift size={13}/> Premio final</span></div>
 <small className="stamp-position-help">{isLinkKind(kind)?"Se muestra una vez por cliente cuando alcanza uno de estos sellos; no concede ningún premio.":"Un intento por sello y ciclo."} {kind==="coupon"?"El último sello está reservado al premio final.":"También puedes elegir el último sello sin sustituir el premio final."}</small></fieldset></ExperienceConfigurator></fieldset>
 {(!editing||editing.active)&&<button className="button button-dark" disabled={busy||!selected.length||selected.length!==positions.length||(kind==="coupon"?!reward:isLinkKind(kind)?!url:totalChance<1||totalChance>100)}>{editing?"Guardar cambios":"Añadir experiencia"}</button>}</form>;
 return <><RewardCatalog businessId={businessId} options={options} currency={currency} intermediate onSaved={reload}/><section className="panel-card experience-management"><div className="experience-list-heading"><div><h2><Gift size={20}/> Experiencias por sello</h2><p className="muted">Una experiencia por sello. Los premios de los juegos se comparten entre posiciones y ciclos.</p></div><button type="button" className="button button-outline button-sm" disabled={busy||total<2||total>30} onClick={()=>{reset();setEnabled(true)}}><Plus size={16}/> Añadir</button></div>
 {total>=2&&total<=30&&<div className="milestone-settings-preview"><StampGrid total={total} earned={0} milestones={activeRules}/><small>Vista de la tarjeta</small></div>}
 <div className="experience-list">{orderedExperienceGroups(groups).map(([key,group])=>{const active=group.filter(x=>x.active),r=active[0]||group[0],slots=experiencePositions(group);return <ExperienceSummary key={key} title={r.game_title||r.label} kind={r.kind||"coupon"} activation={(slots.length===1?"Sello ":"Sellos ")+slots.join(", ")+(isLinkKind(r.kind||"coupon")?" · Una vez por cliente":" · Cada ciclo")} status={active.length?"Activa":"Desactivada"} stats={r.stats} cap={isLinkKind(r.kind||"coupon")?undefined:r.cap} onOpen={()=>edit(group)}/>})}{!groups.size&&<p className="muted">Todavía no hay experiencias configuradas.</p>}</div>
 {enabled&&<ExperienceDialog title="Nueva experiencia" kind={kind} onClose={reset} busy={busy} error={message}>{editor}</ExperienceDialog>}
 {editing&&<ExperienceDialog title={editing.game_title||editing.label} kind={editing.kind||"coupon"} stats={editing.stats} options={editing.prize_options} onClose={reset} busy={busy} error={message} onDelete={()=>void remove(editing)} onStop={editing.active?()=>void disable(editing):undefined}>{editor}</ExperienceDialog>}
 {total>30&&<p>Disponible en tarjetas de hasta 30 sellos.</p>}{message&&!enabled&&!editing&&<p role="alert">{message}</p>}</section></>
}
