"use client";
import {CampaignTypePicker,CampaignPreview,PrizeTypePicker,attachedKinds} from "./CampaignTypePicker";
export type BonusKind="coupon"|"stamps"|"points"|"cashback";
export type IncentiveOption={label:string;chance:number;stock:number;bonus_kind?:BonusKind;bonus_units?:number};
export type Incentive={kind:"coupon"|"wheel"|"scratch"|"surprise";prize:string;bonus_kind?:BonusKind;bonus_units?:number;prize_options:IncentiveOption[];cap:number;validity_days:number;zone:string};
export const defaultIncentive=():Incentive=>({kind:"coupon",prize:"",prize_options:[{label:"",chance:50,stock:10}],cap:100,validity_days:7,zone:Intl.DateTimeFormat().resolvedOptions().timeZone||"UTC"});
export function incentivePayload(value:Incentive|null){if(!value)return undefined;return {...value,prize:value.kind==="coupon"?value.prize:"Premios del juego",prize_options:value.kind==="coupon"?[]:value.prize_options}}
export function BonusFields({kind,units,label,onChange,programType}:{programType?:string;kind?:BonusKind;units?:number;label:string;onChange:(v:{bonus_kind:BonusKind;bonus_units:number;label:string})=>void}){
 const selected=kind||"coupon";
 const kinds:BonusKind[]=["coupon",...(["stamps","points","cashback"] as const).filter(k=>!programType||k===programType)];
 return <div className="form-stack"><span className="campaign-field-label">Tipo de premio</span><PrizeTypePicker kinds={kinds} value={selected} onChange={kind=>{if(kind!==selected)onChange({bonus_kind:kind,bonus_units:0,label:""})}}/>
 {selected==="coupon"?<label>Premio o descuento<input required minLength={3} maxLength={120} value={label} onChange={e=>onChange({bonus_kind:selected,bonus_units:0,label:e.target.value})}/></label>:<label>{selected==="cashback"?"Importe de cashback (moneda del negocio)":selected==="stamps"?"Número de sellos":"Número de puntos"}<input required type="number" min={selected==="cashback"?0.01:1} max={selected==="stamps"?100:selected==="cashback"?1000:100000} step={selected==="cashback"?0.01:1} value={selected==="cashback"?(units||0)/100:units||""} onChange={e=>onChange({bonus_kind:selected,bonus_units:selected==="cashback"?Math.round(Number(e.target.value)*100):Number(e.target.value),label:""})}/><small>Se abona directamente a la tarjeta; debe coincidir con su programa.</small></label>}</div>;
}
export function GamePrizeFields({options,onChange,programType,disabled=false}:{options:IncentiveOption[];onChange:(options:IncentiveOption[])=>void;programType?:string;disabled?:boolean}){
 const total=options.reduce((n,o)=>n+o.chance,0);
 const patch=(i:number,v:Partial<IncentiveOption>)=>onChange(options.map((o,j)=>j===i?{...o,...v}:o));
 return <fieldset className="growth-prize-editor" disabled={disabled}><legend>Premios y probabilidades</legend>
 {options.map((o,i)=><div className="growth-prize-row" key={i}><BonusFields programType={programType} kind={o.bonus_kind} units={o.bonus_units} label={o.label} onChange={v=>patch(i,v)}/><label>Probabilidad (%)<input required type="number" min={1} max={100} value={o.chance||""} onChange={e=>patch(i,{chance:Number(e.target.value)})}/></label><label>Unidades disponibles<input required type="number" min={1} max={100000} value={o.stock||""} onChange={e=>patch(i,{stock:Number(e.target.value)})}/></label>{options.length>1&&<button type="button" className="button button-outline button-sm" onClick={()=>onChange(options.filter((_,j)=>j!==i))}>Quitar</button>}</div>)}
 {options.length<8&&<button type="button" className="button button-outline" onClick={()=>onChange([...options,{label:"",chance:10,stock:10}])}>Añadir otro premio</button>}
 <p className={total>100||total<1?"alert error":"muted"}>Premios: {total}% · Sin premio: {Math.max(0,100-total)}%.</p><small>Las unidades son el máximo total de ese premio entre todos los clientes. Al agotarse, su probabilidad pasa a no ganar; no se redistribuye.</small></fieldset>;
}
export function CampaignIncentiveEditor({value,onChange,disabled=false,programType}:{programType?:string;value:Incentive|null;onChange:(v:Incentive|null)=>void;disabled?:boolean}){
 const patch=(part:Partial<Incentive>)=>{if(value)onChange({...value,...part})};
 return <fieldset className="growth-prize-editor" disabled={disabled}><legend>Incentivo digital (opcional)</legend>
 <label><input type="checkbox" checked={!!value} onChange={e=>onChange(e.target.checked?defaultIncentive():null)}/> Añadir un premio o juego a esta campaña</label>
 {value&&<><div className="campaign-form-section"><h4>Elige la experiencia</h4><CampaignTypePicker kinds={attachedKinds} value={value.kind} onChange={kind=>patch({kind})} disabled={disabled}/><CampaignPreview kind={value.kind} prize={value.prize}/></div>
 {value.kind==="coupon"?<BonusFields programType={programType} kind={value.bonus_kind} units={value.bonus_units} label={value.prize} onChange={v=>patch({bonus_kind:v.bonus_kind,bonus_units:v.bonus_units,prize:v.label})}/>:<GamePrizeFields options={value.prize_options} onChange={prize_options=>patch({prize_options})} programType={programType} disabled={disabled}/>}
 <label>Límite total de premios<input required type="number" min={1} max={100000} value={value.cap} onChange={e=>patch({cap:Number(e.target.value)})}/></label>
 <label>Días de validez de los premios canjeables<input required type="number" min={1} max={90} value={value.validity_days} onChange={e=>patch({validity_days:Number(e.target.value)})}/></label>
 <small>Solo pueden participar quienes reciban esta campaña. Un intento gratuito por tarjeta. Los premios de saldo se abonan directamente; los productos o descuentos se canjean en caja.</small></>}
 </fieldset>;
}
