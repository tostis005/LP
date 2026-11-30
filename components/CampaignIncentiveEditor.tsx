"use client";
import type {ReactNode} from "react";
import {GamePreviewButton} from "./GameExperience";
import {isGameKind} from "@/lib/game-preview";
import {CampaignTypePicker,CampaignPreview,PrizeTypePicker,attachedKinds,isLinkKind,type CampaignKind} from "./CampaignTypePicker";
export type BonusKind="coupon"|"stamps"|"points"|"cashback";
export type IncentiveOption={label:string;chance:number;stock:number;bonus_kind?:BonusKind;bonus_units?:number};
export type Incentive={kind:"coupon"|"wheel"|"scratch"|"surprise"|"review"|"follow";action_url?:string;action_message?:string;prize:string;bonus_kind?:BonusKind;bonus_units?:number;prize_options:IncentiveOption[];cap:number;validity_days:number;zone:string};
export const defaultLinkMessage=(kind:string)=>kind==="review"?"¿Nos cuentas cómo fue tu experiencia? Tu opinión sincera nos ayuda a mejorar.":kind==="follow"?"Síguenos para conocer nuestras novedades.":"";
export const initialGamePrize=():IncentiveOption=>({label:"",chance:10,stock:10});
export const defaultIncentive=():Incentive=>({kind:"coupon",prize:"",prize_options:[initialGamePrize()],cap:100,validity_days:7,zone:Intl.DateTimeFormat().resolvedOptions().timeZone||"UTC"});
export function incentivePayload(value:Incentive|null){if(!value)return undefined;return {...value,action_message:isLinkKind(value.kind)?value.action_message??defaultLinkMessage(value.kind):undefined,prize:value.kind==="coupon"?value.prize:isLinkKind(value.kind)?"Invitación voluntaria":"Premios del juego",prize_options:value.kind==="coupon"||isLinkKind(value.kind)?[]:value.prize_options}}
export function BonusFields({kind,units,label,onChange,programType}:{programType?:string;kind?:BonusKind;units?:number;label:string;onChange:(v:{bonus_kind:BonusKind;bonus_units:number;label:string})=>void}){
 const selected=kind||"coupon";
 const kinds:BonusKind[]=["coupon",...(["stamps","points","cashback"] as const).filter(k=>!programType||k===programType)];
 return <div className="form-stack"><span className="campaign-field-label">Tipo de premio</span><PrizeTypePicker kinds={kinds} value={selected} onChange={kind=>{if(kind!==selected)onChange({bonus_kind:kind,bonus_units:0,label:""})}}/>
 {selected==="coupon"?<label>Premio o descuento<input required minLength={3} maxLength={120} value={label} onChange={e=>onChange({bonus_kind:selected,bonus_units:0,label:e.target.value})}/></label>:<label>{selected==="cashback"?"Importe de cashback (moneda del negocio)":selected==="stamps"?"Número de sellos":"Número de puntos"}<input required type="number" min={selected==="cashback"?0.01:1} max={selected==="stamps"?100:selected==="cashback"?1000:100000} step={selected==="cashback"?0.01:1} value={selected==="cashback"?(units||0)/100:units||""} onChange={e=>onChange({bonus_kind:selected,bonus_units:selected==="cashback"?Math.round(Number(e.target.value)*100):Number(e.target.value),label:""})}/><small>Se abona directamente a la tarjeta; debe coincidir con su programa.</small></label>}</div>;
}
export function GamePrizeFields({options,onChange,programType,disabled=false,issued={}}:{options:IncentiveOption[];onChange:(options:IncentiveOption[])=>void;programType?:string;disabled?:boolean;issued?:Record<string,number>}){
 const total=options.reduce((n,o)=>n+o.chance,0);
 const patch=(i:number,v:Partial<IncentiveOption>)=>onChange(options.map((o,j)=>j===i?{...o,...v}:o));
 return <fieldset className="growth-prize-editor" disabled={disabled}><legend>Premios y probabilidades</legend>
 {options.map((o,i)=><div className="growth-prize-row" key={i}>{issued[i]?<div className="experience-locked-prize"><strong>{o.label}</strong><small>{issued[i]} emitidos · Premio conservado</small></div>:<BonusFields programType={programType} kind={o.bonus_kind} units={o.bonus_units} label={o.label} onChange={v=>patch(i,v)}/>}<label>Probabilidad (%)<input required type="number" min={1} max={100} value={o.chance||""} onChange={e=>patch(i,{chance:Number(e.target.value)})}/></label><label>Unidades disponibles<input required type="number" min={Math.max(1,issued[i]||0)} max={100000} value={o.stock||""} onChange={e=>patch(i,{stock:Number(e.target.value)})}/></label>{options.length>1&&!Object.keys(issued).some(k=>Number(k)>=i&&issued[k]>0)&&<button type="button" className="button button-outline button-sm" onClick={()=>onChange(options.filter((_,j)=>j!==i))}>Quitar</button>}</div>)}
 {options.length<8&&<button type="button" className="button button-outline" onClick={()=>onChange([...options,initialGamePrize()])}>Añadir otro premio</button>}
 <p className={total>100||total<1?"alert error":"muted"}>Premios: {total}% · Sin premio: {Math.max(0,100-total)}%.</p><small>Las unidades son el máximo total de ese premio entre todos los clientes. Al agotarse, su probabilidad pasa a no ganar; no se redistribuye.</small></fieldset>;
}
export type ExperienceSettings={title:string;kind:CampaignKind;prize:string;bonus_kind:BonusKind;bonus_units:number;prize_options:IncentiveOption[];cap:number;validity_days:number;action_url?:string;action_message?:string};
export function ExperienceConfigurator({value,onChange,kinds,programType,disabled=false,showTitle=true,showPicker=true,directFields,extraPreview,children,issued}:{value:ExperienceSettings;onChange:(patch:Partial<ExperienceSettings>)=>void;kinds:readonly CampaignKind[];programType?:string;disabled?:boolean;showTitle?:boolean;showPicker?:boolean;directFields?:ReactNode;extraPreview?:{multiplier?:number;target?:number};children?:ReactNode;issued?:Record<string,number>}){
 const isGame=isGameKind(value.kind);
 return <div className="form-stack">
 <section className="campaign-form-section"><h4>Tipo de experiencia</h4>{showPicker&&<CampaignTypePicker kinds={kinds} value={value.kind} onChange={kind=>{if(kind!==value.kind)onChange({kind,action_message:defaultLinkMessage(kind),action_url:""})}} disabled={disabled}/>}<CampaignPreview kind={value.kind} title={value.title} prize={value.prize} {...extraPreview}/>{isGameKind(value.kind)&&<GamePreviewButton kind={value.kind} title={value.title} options={value.prize_options} validityDays={value.validity_days} disabled={disabled}/>}</section>
 {showTitle&&<section className="campaign-form-section"><h4>Nombre</h4><label>Nombre de la experiencia<input required minLength={3} maxLength={50} value={value.title} disabled={disabled} onChange={e=>onChange({title:e.target.value})}/></label></section>}
 {isLinkKind(value.kind)?<section className="campaign-form-section"><h4>Invitación</h4><label>Enlace de destino (HTTPS)<input type="url" required maxLength={2048} placeholder={value.kind==="review"?"https://g.page/r/…/review":"https://www.instagram.com/…/"} value={value.action_url||""} onChange={e=>onChange({action_url:e.target.value})}/></label><label>Mensaje al cliente<textarea required maxLength={280} rows={3} value={value.action_message??defaultLinkMessage(value.kind)} onChange={e=>onChange({action_message:e.target.value})}/></label></section>:value.kind==="multiplier"?directFields:<section className="campaign-form-section"><h4>Premios y condiciones</h4>
 {isGame?<GamePrizeFields issued={issued} options={value.prize_options} onChange={prize_options=>onChange({prize_options})} programType={programType} disabled={disabled}/>:directFields??<BonusFields programType={programType} kind={value.bonus_kind} units={value.bonus_units} label={value.prize} onChange={v=>onChange({bonus_kind:v.bonus_kind,bonus_units:v.bonus_units,prize:v.label})}/>}
 {(isGame||directFields===undefined)&&<><label>Máximo total de premios<input required type="number" min={1} max={100000} value={value.cap||""} disabled={disabled} onChange={e=>onChange({cap:Number(e.target.value)})}/></label><label>Días para canjear después de conseguirlo<input required type="number" min={1} max={90} value={value.validity_days||""} disabled={disabled} onChange={e=>onChange({validity_days:Number(e.target.value)})}/></label></>}
 </section>}
 {children}
 </div>;
}
export function CampaignIncentiveEditor({value,onChange,disabled=false,programType}:{programType?:string;value:Incentive|null;onChange:(v:Incentive|null)=>void;disabled?:boolean}){
 const patch=(part:Partial<Incentive>)=>{if(value)onChange({...value,...part})};
 return <fieldset className="growth-prize-editor" disabled={disabled}><legend>Incentivo digital (opcional)</legend>
 <label><input type="checkbox" checked={!!value} onChange={e=>onChange(e.target.checked?defaultIncentive():null)}/> Añadir un premio, juego o invitación a esta campaña</label>
 {value&&<ExperienceConfigurator value={{...value,title:"",bonus_kind:value.bonus_kind||"coupon",bonus_units:value.bonus_units||0}} onChange={v=>patch({...v,kind:(v.kind||value.kind) as Incentive["kind"]})} kinds={attachedKinds} programType={programType} disabled={disabled} showTitle={false}>{!isLinkKind(value.kind)&&<small>Solo pueden participar quienes reciban esta campaña. Un intento gratuito por tarjeta. Los premios de saldo se abonan directamente; los productos o descuentos se canjean en caja.</small>}</ExperienceConfigurator>}
 </fieldset>;
}
