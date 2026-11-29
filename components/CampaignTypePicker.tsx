"use client";
import {Check,Ticket,Gift,Cake,Users,Target,Zap,Sparkles,ArrowRight,CalendarDays,UserPlus,ShoppingBag,Wallet,Stamp,Coins} from "lucide-react";
import "./growth-campaigns.css";

const meta={
 coupon:{label:"Premio directo",description:"Regala saldo, un producto o un descuento.",action:"Conseguir premio"},
 multiplier:{label:"Doble o triple saldo",description:"Multiplica las recompensas en días y horas concretos.",action:"Compra y gana más"},
 wheel:{label:"Ruleta",description:"Gira la ruleta y descubre qué premio te toca.",action:"Girar ruleta"},
 scratch:{label:"Rasca y gana",description:"Rasca una tarjeta para descubrir el resultado.",action:"Rascar y revelar"},
 surprise:{label:"Regalo sorpresa",description:"Abre un regalo y descubre qué hay dentro.",action:"Abrir regalo"},
 birthday:{label:"Cumpleaños",description:"Celebra el cumpleaños de tus clientes con un premio.",action:"Recibir mi regalo"},
 referral:{label:"Invita a un amigo",description:"Premia a ambos cuando el amigo haga su primera compra.",action:"Invitar a un amigo"},
 challenge:{label:"Reto de compras",description:"Recompensa a quienes completen un objetivo de compras.",action:"Ver mi progreso"},
} as const;
export type CampaignKind=keyof typeof meta;
export const manualKinds=["coupon","multiplier","wheel","scratch","surprise"] as const;
export const automaticKinds=["birthday","referral","challenge"] as const;
export const attachedKinds=["coupon","wheel","scratch","surprise"] as const;
export function CampaignArt({kind}:{kind:CampaignKind}){
 const common={width:64,height:64,viewBox:"0 0 64 64","aria-hidden":true as const,focusable:false as const};
 if(kind==="wheel")return <svg {...common}><circle cx="32" cy="34" r="24" fill="#fff8e9" stroke="#d2aa69" strokeWidth="3"/>{["#9b4561","#e9bc71","#669b88","#e7d6b6","#ba6b77","#d5a451"].map((color,i)=>{const a=i*Math.PI/3,b=(i+1)*Math.PI/3;return <path key={color} d={`M32 34 L${32+21*Math.sin(a)} ${34-21*Math.cos(a)} A21 21 0 0 1 ${32+21*Math.sin(b)} ${34-21*Math.cos(b)} Z`} fill={color} stroke="#fff8e9" strokeWidth="1.5"/>})}<circle cx="32" cy="34" r="7" fill="#fff8e9"/><path d="M25 5h14l-7 13Z" fill="#682b42"/><path d="m32 29 1.7 3.4 3.8.6-2.8 2.6.7 3.8-3.4-1.8-3.4 1.8.7-3.8-2.8-2.6 3.8-.6Z" fill="#a27637"/></svg>;
 if(kind==="scratch")return <svg {...common}><rect x="6" y="15" width="52" height="35" rx="8" fill="#fff6e6" stroke="#b9824f" strokeWidth="1.8"/><rect x="11" y="20" width="42" height="25" rx="5" fill="#c5bdc0"/><path d="m17 40 12-15m-6 19 17-21m-4 21 10-12" stroke="#fff8e9" strokeWidth="4" strokeLinecap="round"/><path d="m37 11 2 5 5 2-5 2-2 5-2-5-5-2 5-2Z" fill="#9b4561"/><circle cx="48" cy="43" r="3" fill="#d8a85c"/></svg>;
 const Icon=kind==="coupon"?Ticket:kind==="multiplier"?Zap:kind==="surprise"?Gift:kind==="birthday"?Cake:kind==="referral"?Users:Target;
 return <span className={"campaign-art-icon campaign-art-"+kind} aria-hidden="true"><Icon size={32} strokeWidth={1.7}/>{kind==="surprise"&&<Sparkles className="campaign-art-spark" size={16}/>}</span>;
}
export function CampaignTypePicker<T extends CampaignKind>({kinds,value,onChange,disabled=false}:{kinds:readonly T[];value:T;onChange:(kind:T)=>void;disabled?:boolean}){
 return <div className="campaign-type-picker" role="group" aria-label="Tipo de campaña">{kinds.map(kind=><button key={kind} type="button" disabled={disabled} aria-pressed={kind===value} className={"campaign-type-card"+(kind===value?" is-active":"")} onClick={()=>onChange(kind)}><span className="campaign-type-check" aria-hidden="true">{kind===value&&<Check size={13} strokeWidth={3}/>}</span><CampaignArt kind={kind}/><span className="campaign-type-copy"><strong>{meta[kind].label}</strong><span>{meta[kind].description}</span></span></button>)}</div>;
}
export function CampaignPreview({kind,multiplier=2,target=5,prize,title}:{kind:CampaignKind;multiplier?:number;target?:number;prize?:string;title?:string}){
 const steps=Math.max(1,Math.min(8,target||5));
 return <div className="campaign-preview"><div className="campaign-preview-info"><span className="campaign-preview-kicker">Así lo verá tu cliente</span><strong>{title?.trim()||meta[kind].label}</strong><p>{meta[kind].description}</p><small>Vista previa ilustrativa · no activa ni canjea premios.</small></div><div className="campaign-preview-card" aria-hidden="true">
 {kind==="challenge"?<><Target size={24}/><div className="campaign-preview-progress">{Array.from({length:steps},(_,i)=><span key={i} className={i<Math.floor(steps/2)?"done":""}>{i<Math.floor(steps/2)?<Check size={12}/>:<ShoppingBag size={11}/>}</span>)}</div><small>Ejemplo de progreso · {target||5} compras</small></>:kind==="referral"?<><div className="campaign-preview-referral"><Users size={27}/><ArrowRight size={16}/><UserPlus size={27}/></div><small>Invita · Primera compra · Premio</small></>:kind==="multiplier"?<><div className="campaign-preview-multiplier"><Zap size={24}/><strong>×{multiplier}</strong></div><small><CalendarDays size={13}/> En el horario de tu promoción</small></>:<><CampaignArt kind={kind}/>{kind==="coupon"&&<span className="campaign-preview-reward">{prize?.trim()||"Tu premio especial"}</span>}{kind==="birthday"&&<span>¡Feliz cumpleaños!</span>}</>}
 <span className="campaign-preview-action">{meta[kind].action}</span></div></div>;
}
export function PrizeTypePicker<T extends "coupon"|"stamps"|"points"|"cashback">({value,onChange,kinds}:{value:T;onChange:(kind:T)=>void;kinds:readonly T[]}){
 const options={coupon:{label:"Producto o descuento",Icon:Ticket},stamps:{label:"Sellos extra",Icon:Stamp},points:{label:"Puntos extra",Icon:Coins},cashback:{label:"Cashback extra",Icon:Wallet}};
 return <div className="campaign-prize-picker" role="group" aria-label="Tipo de premio">{kinds.map(kind=>{const {label,Icon}=options[kind];return <button type="button" key={kind} aria-pressed={kind===value} className={"campaign-prize-choice"+(kind===value?" is-active":"")} onClick={()=>onChange(kind)}><Icon size={19} aria-hidden="true"/><span>{label}</span>{kind===value&&<Check size={15} aria-hidden="true"/>}</button>})}</div>;
}
